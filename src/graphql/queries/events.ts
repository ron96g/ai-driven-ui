import { gql } from "@apollo/client";

export const GET_EVENT_SPECS = gql`
  query GetEventSpecs($search: String) {
    eventSpecs(search: $search) {
      id
      name
      description
      version
      status
      maintainedBy
      tags
      updatedAt
      featured
      eventTypes {
        id
        eventName
        summary
      }
      exposures {
        id
        application {
          id
          environment {
            id
            name
            color
          }
          team {
            id
            name
          }
        }
      }
    }
  }
`;

export const GET_EVENT_SPEC = gql`
  query GetEventSpec($id: ID!) {
    eventSpec(id: $id) {
      id
      name
      description
      version
      status
      maintainedBy
      tags
      updatedAt
      exposures {
        id
        eventType
        publishUrl
        version
        application {
          id
          name
          environment {
            id
            name
            color
          }
          team {
            id
            name
          }
        }
      }
      eventTypes {
        id
        eventName
        summary
        description
        payloadSchema
      }
    }
  }
`;
