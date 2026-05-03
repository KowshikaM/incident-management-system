import asyncio
import json
from aiokafka import AIOKafkaConsumer
from app.config import KAFKA_BOOTSTRAP_SERVERS, KAFKA_TOPIC
from app.database import SessionLocal, Base, engine
from app import models
from app.schema_migrations import run_lightweight_migrations
from worker.processor import process_signal

Base.metadata.create_all(bind=engine)
run_lightweight_migrations()


async def create_consumer():
    for attempt in range(20):
        try:
            consumer = AIOKafkaConsumer(
                KAFKA_TOPIC,
                bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS,
                group_id="ims-worker-group",
                value_deserializer=lambda value: json.loads(value.decode("utf-8")),
                auto_offset_reset="earliest",
            )
            await consumer.start()
            return consumer
        except Exception as error:
            print(f"Kafka consumer startup failed. Attempt {attempt + 1}/20: {error}")
            await asyncio.sleep(5)
    raise RuntimeError("Unable to start Kafka consumer")


async def consume_signals():
    consumer = await create_consumer()
    try:
        print("Worker started. Listening for signals...")
        async for message in consumer:
            signal = message.value
            db = SessionLocal()
            try:
                incident = process_signal(db, signal)
                print(
                    f"Processed signal component={signal.get('component_id')} "
                    f"incident={incident.id} count={incident.signal_count} severity={incident.severity}"
                )
            except Exception as error:
                print(f"Error processing signal: {error}")
                db.rollback()
            finally:
                db.close()
    finally:
        await consumer.stop()


if __name__ == "__main__":
    asyncio.run(consume_signals())
