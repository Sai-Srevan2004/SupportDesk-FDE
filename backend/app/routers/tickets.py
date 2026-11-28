
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.schemas.ticket import (
    TicketCreate,
    TicketUpdate,
    TicketResponse,
    TicketPriority,
    TicketStatus,
    TicketAssignment
)
from app.services.ticket_service import TicketService
from app.core.dependencies import get_current_user, require_roles
from app.models.user import User


router = APIRouter(
    prefix="/api/tickets",
    tags=["Tickets"],
)


# View tickets accessible to the logged-in user
@router.get("", response_model=list[TicketResponse])
def get_tickets(
    status_filter: TicketStatus | None = Query(default=None, alias="status"),
    priority: TicketPriority | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    service = TicketService(db)

    return service.get_all(
        current_user=current_user,
        status=status_filter.value if status_filter else None,
        priority=priority.value if priority else None,
    )


# View an individual accessible ticket
@router.get("/{ticket_id}", response_model=TicketResponse)
def get_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    service = TicketService(db)

    ticket = service.get_by_id(ticket_id, current_user)

    if ticket is None:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found",
        )

    return ticket


# Customers, admins can create tickets

@router.post("", response_model=TicketResponse, status_code=201)
def create_ticket(
    ticket_data: TicketCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("customer", "admin")),
):
    service = TicketService(db)
    return service.create(ticket_data, created_by=current_user.id)



# Only admins can assign tickets to agents
@router.patch("/{ticket_id}/assign", response_model=TicketResponse)
def assign_ticket(
    ticket_id: int,
    assignment: TicketAssignment,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    service = TicketService(db)

    try:
        ticket = service.assign_ticket(
            ticket_id=ticket_id,
            agent_id=assignment.agent_id,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    if ticket is None:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found",
        )

    return ticket



# Only admins can completely replace a ticket
@router.put("/{ticket_id}", response_model=TicketResponse)
def replace_ticket(
    ticket_id: int,
    data: TicketCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    service = TicketService(db)

    ticket = service.replace(ticket_id, data, current_user)

    if ticket is None:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found",
        )

    return ticket


# Agents and admins can partially update tickets
@router.patch("/{ticket_id}", response_model=TicketResponse)
def update_ticket(
    ticket_id: int,
    data: TicketUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("agent", "admin")),
):
    # Agents can only change status and priority.
    updates = data.model_dump(exclude_unset=True)

    if current_user.role == "agent":
        allowed_fields = {"status", "priority"}

        if not set(updates).issubset(allowed_fields):
            raise HTTPException(
                status_code=403,
                detail="Agents can only update ticket status and priority",
            )

        service = TicketService(db)

    ticket = service.update(ticket_id, data, current_user)

    if ticket is None:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found",
        )

    return ticket


# Only admins can delete tickets
@router.delete(
    "/{ticket_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    service = TicketService(db)

    deleted = service.delete(ticket_id, current_user)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found",
        )

    return Response(status_code=status.HTTP_204_NO_CONTENT)
