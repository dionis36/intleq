import asyncio
import sys
import os

# Add the parent directory to sys.path so we can import 'app'
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.database.connection import AsyncSessionLocal
from app.models.user import User
from app.core.security import get_password_hash

async def create_admin(email: str, password: str):
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).filter(User.email == email))
        user = result.scalars().first()

        if user:
            print(f"[-] User {email} already exists. Updating role to admin...")
            user.role = "admin"
            user.password_hash = get_password_hash(password)
        else:
            print(f"[+] Creating new admin user: {email}")
            user = User(
                email=email,
                password_hash=get_password_hash(password),
                role="admin"
            )
            db.add(user)
            
        await db.commit()
        print("[+] Admin successfully provisioned!")

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python create_admin.py <email> <password>")
        sys.exit(1)
        
    email = sys.argv[1]
    password = sys.argv[2]
    
    # Run the async function
    asyncio.run(create_admin(email, password))
