import { gql } from "@apollo/client";

export const GET_APPROVALS = gql`
  query GetApprovals($environmentId: ID) {
    approvals(environmentId: $environmentId) {
      id
      requesterTeam
      requesterName
      targetResource
      targetResourceIcon
      type
      status
      category
      strategy
      environmentId
      environment {
        id
        name
        color
      }
      createdAt
    }
    approvalStats(environmentId: $environmentId) {
      activeRequests
      avgDecisionTimeHours
    }
  }
`;

export const APPROVE_REQUEST = gql`
  mutation ApproveRequest($id: ID!) {
    approveRequest(id: $id) {
      id
      status
    }
  }
`;

export const REJECT_REQUEST = gql`
  mutation RejectRequest($id: ID!) {
    rejectRequest(id: $id) {
      id
      status
    }
  }
`;
