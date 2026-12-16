import { useOutletContext } from 'react-router-dom';

export interface TicketPermissions {
  create_ticket: boolean;
  view_all_tickets: boolean;
  change_status: boolean;
  change_priority: boolean;
  assign_agent: boolean;
}

export function useTicketPermissions() {
  return useOutletContext<TicketPermissions>();
}
