import { gql } from "@apollo/client";

export const GET_APPLICATIONS = gql`
  query GetApplications($environmentId: ID) {
    applications(environmentId: $environmentId) {
      id
      name
      description
      status
      category
      environmentId
      environment {
        id
        name
        color
      }
      team {
        id
        name
      }
      features {
        type
        enabled
      }
    }
    dashboardStats(environmentId: $environmentId) {
      globalHealth
      securityAuditStatus
      lastScanAgo
    }
  }
`;

export const GET_APPLICATION = gql`
  query GetApplication($id: ID!) {
    application(id: $id) {
      id
      name
      description
      status
      category
      environmentId
      environment {
        id
        name
        color
      }
      clientId
      clientSecret
      tokenUrl
      gatewayUrl
      team {
        id
        name
        members {
          id
          name
          role
          accessLevel
        }
      }
      techSpecs {
        language
        infrastructure
        database
        repository
      }
      subscriptions {
        id
        basePath
        url
        status
        approvedAt
        apiSpec {
          id
          name
          version
        }
        features {
          type
          enabled
          config
          description
        }
      }
      exposures {
        id
        basePath
        version
        apiSpec {
          id
          name
        }
        features {
          type
          enabled
          config
          description
        }
      }
      eventSubscriptions {
        id
        eventType
        deliveryMethod
        url
        status
        approvedAt
        eventSpec {
          id
          name
          version
        }
        features {
          type
          enabled
          config
          description
        }
      }
      eventExposures {
        id
        eventType
        publishUrl
        version
        eventSpec {
          id
          name
        }
        features {
          type
          enabled
          config
          description
        }
      }
      features {
        type
        enabled
        config
        description
      }
    }
  }
`;

export const CREATE_APPLICATION = gql`
  mutation CreateApplication($input: CreateApplicationInput!) {
    createApplication(input: $input) {
      id
      name
      description
      status
      category
      environmentId
    }
  }
`;

export const UPDATE_APPLICATION = gql`
  mutation UpdateApplication($id: ID!, $input: UpdateApplicationInput!) {
    updateApplication(id: $id, input: $input) {
      id
      name
      description
      status
      category
    }
  }
`;

export const DELETE_APPLICATION = gql`
  mutation DeleteApplication($id: ID!) {
    deleteApplication(id: $id)
  }
`;
