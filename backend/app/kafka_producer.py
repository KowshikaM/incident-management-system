import json
import asyncio
from aiokafka import AIOKafkaProducer
from app.config import KAFKA_BOOTSTRAP_SERVERS, KAFKA_TOPIC

producer = None


async def start_kafka_producer():
    global producer
    if producer is not None:
        return

    for attempt in range(10):
        try:
            producer = AIOKafkaProducer(
                bootstrap_servers=KAFKA_BOOTSTRAP_SERVERS,
                value_serializer=lambda value: json.dumps(value, default=str).encode("utf-8")
            )
            await producer.start()
            print("Kafka producer started")
            return
        except Exception as error:
            print(f"Kafka producer startup failed. Attempt {attempt + 1}/10: {error}")
            await asyncio.sleep(5)
    raise RuntimeError("Unable to start Kafka producer")


async def stop_kafka_producer():
    global producer
    if producer:
        await producer.stop()
        producer = None


async def publish_signal(signal_data: dict):
    if producer is None:
        raise RuntimeError("Kafka producer is not started")
    await producer.send_and_wait(KAFKA_TOPIC, signal_data)
