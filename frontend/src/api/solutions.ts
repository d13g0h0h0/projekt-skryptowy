import { request } from "./client.ts";
import type { CreateSolutionInput, CreateVoteInput, Solution, SolutionId, Vote, TaskId} from "./types.ts";

const endpoint = "/api/solutions/";
const task_endpoint = "/api/tasks/"

export const solutionsApi = {
  getForTask: (id: TaskId) =>
    request<Solution[]>(`${task_endpoint}${id}/solutions/`),
  create: (taskId: TaskId, input: CreateSolutionInput) =>
    request<Solution>(`${task_endpoint}${taskId}/solutions/`, { method: 'POST', body: input }),
  update: (id: SolutionId, input: CreateSolutionInput) =>
    request<Solution>(`${endpoint}${id}/`, { method: 'PUT', body: input }),
  remove: (id: SolutionId) =>
    request<void>(`${endpoint}${id}/`, { method: 'DELETE' }),
  update_vote: (id: SolutionId, input: CreateVoteInput) =>
    request<Vote>(`${endpoint}${id}/vote/`, { method: 'PUT', body: input }),
  remove_vote: (id: SolutionId) =>
    request<void>(`${endpoint}${id}/vote/`, { method: 'DELETE' }),
}