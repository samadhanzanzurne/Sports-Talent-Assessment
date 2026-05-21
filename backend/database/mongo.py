from motor.motor_asyncio import AsyncIOMotorClient
import certifi
from config import MONGODB_URL, DB_NAME

client: AsyncIOMotorClient = None


async def connect_db():
    global client
    client = AsyncIOMotorClient(MONGODB_URL, tls=True, tlsAllowInvalidCertificates=True, tlsCAFile=certifi.where())
    db = client[DB_NAME]
    # Create indexes
    await db["athletes"].create_index("name")
    await db["assessments"].create_index("athleteId")
    await db["scores"].create_index([("athleteId", 1), ("createdAt", -1)])
    print(f"SUCCESS: Connected to MongoDB Atlas - DB: {DB_NAME}")


async def close_db():
    global client
    if client:
        client.close()
        print("🔌 MongoDB connection closed")


def get_db():
    return client[DB_NAME]
