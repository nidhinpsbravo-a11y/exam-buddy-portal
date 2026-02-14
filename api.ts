// api.ts
import { API_CONFIG } from './config';
import { APIResponse, Responses } from './types';

export const apiCall = async (action: string, params: Record<string, any>) => {
  const response = await fetch(API_CONFIG.APP2_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      action,
      ...params
    })
  });

  if (!response.ok) {
    throw new Error(`API call failed: ${response.statusText}`);
  }

  return await response.json();
};

export const getExamData = async (sheetId: string): Promise<APIResponse> => {
  return await apiCall(API_CONFIG.ACTIONS.GET_EXAM_DATA, { sheetId });
};

export const startExamSession = async (
  sheetId: string, 
  examId: string, 
  studentName: string, 
  rollNumber: string
) => {
  return await apiCall(API_CONFIG.ACTIONS.START_EXAM, {
    sheetId,
    examId,
    studentName,
    rollNumber
  });
};

export const saveResponses = async (
  sheetId: string,
  sessionId: string,
  responses: Responses
) => {
  return await apiCall(API_CONFIG.ACTIONS.SAVE_RESPONSES, {
    sheetId,
    sessionId,
    responses
  });
};

export const submitExam = async (
  sheetId: string,
  sessionId: string,
  responses: Responses
) => {
  return await apiCall(API_CONFIG.ACTIONS.SUBMIT_EXAM, {
    sheetId,
    sessionId,
    responses
  });
};
