import { gql } from "@apollo/client";

export const GET_TEAMS = gql`
  query GetTeams($environmentId: ID) {
    teams(environmentId: $environmentId) {
      id
      name
      description
      environmentId
      environment {
        id
        name
        color
        status
      }
      memberCount
      activeProjects
      techStack
      incidents
    }
  }
`;

export const GET_TEAM = gql`
  query GetTeam($id: ID!) {
    team(id: $id) {
      id
      name
      description
      environmentId
      environment {
        id
        name
        color
        status
      }
      memberCount
      activeProjects
      techStack
      incidents
      members {
        id
        name
        role
        accessLevel
      }
      applications {
        id
        name
        status
      }
      pendingApprovals {
        id
        requesterTeam
        targetResource
        type
        status
        strategy
        createdAt
      }
    }
  }
`;

export const GET_DASHBOARD_STATS = gql`
  query GetDashboardStats($environmentId: ID) {
    dashboardStats(environmentId: $environmentId) {
      totalSquads
      totalEngineers
      orgHealth
    }
  }
`;

export const CREATE_TEAM = gql`
  mutation CreateTeam($input: CreateTeamInput!) {
    createTeam(input: $input) {
      id
      name
      description
      environmentId
      memberCount
      activeProjects
    }
  }
`;

export const UPDATE_TEAM = gql`
  mutation UpdateTeam($id: ID!, $input: UpdateTeamInput!) {
    updateTeam(id: $id, input: $input) {
      id
      name
      description
    }
  }
`;

export const DELETE_TEAM = gql`
  mutation DeleteTeam($id: ID!) {
    deleteTeam(id: $id)
  }
`;

export const ADD_TEAM_MEMBER = gql`
  mutation AddTeamMember($teamId: ID!, $input: AddTeamMemberInput!) {
    addTeamMember(teamId: $teamId, input: $input) {
      id
      name
      role
      accessLevel
    }
  }
`;

export const REMOVE_TEAM_MEMBER = gql`
  mutation RemoveTeamMember($teamId: ID!, $memberId: ID!) {
    removeTeamMember(teamId: $teamId, memberId: $memberId)
  }
`;
