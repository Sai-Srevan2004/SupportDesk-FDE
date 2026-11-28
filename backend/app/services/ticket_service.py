
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.ticket import Ticket
from app.models.user import User
from app.schemas.ticket import TicketCreate, TicketUpdate


class TicketService:
    def __init__(self, db: Session):
        self.db = db

    def get_all(
        self,
        current_user: User,
        status=None,
        priority=None
    ):
        statement = select(Ticket)

        # Customers can see only tickets they created.
        if current_user.role == "customer":
            statement = statement.where(
                Ticket.created_by == current_user.id
            )

        # Agents can see only tickets assigned to them.
        elif current_user.role == "agent":
            statement = statement.where(
                Ticket.assigned_to == current_user.id
            )

        # Admins can see all tickets.
        elif current_user.role != "admin":
            statement = statement.where(Ticket.id == -1)

        if status:
            statement = statement.where(Ticket.status == status)

        if priority:
            statement = statement.where(Ticket.priority == priority)

        return self.db.scalars(statement).all()

    def get_by_id(self, ticket_id: int, current_user: User):
        statement = select(Ticket).where(Ticket.id == ticket_id)

        if current_user.role == "customer":
            statement = statement.where(
                Ticket.created_by == current_user.id
            )

        elif current_user.role == "agent":
            statement = statement.where(
                Ticket.assigned_to == current_user.id
            )

        elif current_user.role != "admin":
            statement = statement.where(Ticket.id == -1)

        return self.db.scalar(statement)

    def create(self, ticket_data: TicketCreate, created_by: int):
        ticket = Ticket(
            title=ticket_data.title,
            description=ticket_data.description,
            priority=ticket_data.priority.value,
            created_by=created_by,
        )

        self.db.add(ticket)
        self.db.commit()
        self.db.refresh(ticket)

        return ticket

    
    def assign_ticket(self, ticket_id: int, agent_id: int):
        # Check whether the ticket exists.
        ticket = self.db.get(Ticket, ticket_id)

        if ticket is None:
            return None

        # Check whether the selected user exists.
        agent = self.db.get(User, agent_id)

        if agent is None:
            raise ValueError("Agent not found")

        # Only active users with the agent role can be assigned.
        if agent.role != "agent" or not agent.is_active:
            raise ValueError("Selected user is not an active support agent")

        # Assign the ticket to the agent.
        ticket.assigned_to = agent.id

        self.db.commit()
        self.db.refresh(ticket)

        return ticket


    def replace(
            self,
            ticket_id: int,
            data: TicketCreate,
            current_user: User
        ):
            ticket = self.get_by_id(ticket_id, current_user)

            if ticket is None:
                return None

            ticket.title = data.title
            ticket.description = data.description
            ticket.priority = data.priority.value
            ticket.status = "open"

            self.db.commit()
            self.db.refresh(ticket)

            return ticket

    def update(
            self,
            ticket_id: int,
            data: TicketUpdate,
            current_user: User
        ):
            ticket = self.get_by_id(ticket_id, current_user)

            if ticket is None:
                return None

            updates = data.model_dump(exclude_unset=True)

            for field, value in updates.items():
                if value is not None:
                    if hasattr(value, "value"):
                        value = value.value

                    setattr(ticket, field, value)

            self.db.commit()
            self.db.refresh(ticket)

            return ticket

    def delete(self, ticket_id: int, current_user: User):
            ticket = self.get_by_id(ticket_id, current_user)

            if ticket is None:
                return False

            self.db.delete(ticket)
            self.db.commit()

            return True
