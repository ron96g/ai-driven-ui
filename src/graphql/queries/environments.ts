import { gql } from "@apollo/client";

export const GET_ENVIRONMENTS = gql`
  query GetEnvironments {
    environments {
      id
      name
      color
      status
    }
  }
`;
