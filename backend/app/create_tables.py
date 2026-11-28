from app.database import Base, engine
from app.models.ticket import Ticket


# Create all tables registered with Base metadata.
Base.metadata.create_all(bind=engine)

print("Database tables created successfully!")