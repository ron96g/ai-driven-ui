import { gql } from "@apollo/client";

export const GET_CATALOGUE_SPECS = gql`
  query GetCatalogueSpecs($search: String) {
    catalogueSpecs(search: $search) {
      id
      name
      description
      version
      status
      maintainedBy
      tags
      updatedAt
      featured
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

export const GET_API_SPEC = gql`
  query GetApiSpec($id: ID!) {
    apiSpec(id: $id) {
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
        basePath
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
      endpoints {
        id
        method
        path
        summary
        description
        authentication
        parameters {
          name
          type
          required
          description
        }
        requestBody
        responses {
          statusCode
          label
          description
          body
        }
      }
    }
  }
`;

export const CREATE_API_SPEC = gql`
  mutation CreateApiSpec($input: CreateApiSpecInput!) {
    createApiSpec(input: $input) {
      id
      name
      description
      version
      status
      maintainedBy
      tags
    }
  }
`;
