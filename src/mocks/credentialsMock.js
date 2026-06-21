// Mock database of digital credentials
export const MOCK_CREDENTIALS = [
  {
    id: 'cred-aadhaar',
    type: 'Aadhaar Card',
    holderName: 'Aarav Sharma',
    issueDate: '2024-05-15',
    status: 'Active',
    sensitiveLabel: 'Aadhaar Number',
    sensitiveValue: '4532-8921-0943'
  },
  {
    id: 'cred-dl',
    type: 'Driving License',
    holderName: 'Aarav Sharma',
    issueDate: '2022-10-10',
    status: 'Active',
    sensitiveLabel: 'License Number',
    sensitiveValue: 'DL-1420220098765'
  },
  {
    id: 'cred-ekyc',
    type: 'eKYC Profile',
    holderName: 'Aarav Sharma',
    issueDate: '2025-01-20',
    status: 'Verified',
    sensitiveLabel: 'PAN Card Number',
    sensitiveValue: 'ABCDE1234F'
  },
  {
    id: 'cred-health',
    type: 'ABHA Health Card',
    holderName: 'Aarav Sharma',
    issueDate: '2023-12-05',
    status: 'Active',
    sensitiveLabel: 'ABHA Address',
    sensitiveValue: 'aarav.sharma@abdm'
  }
];

/**
 * Configuration selector for API responses.
 * Can be changed dynamically or configured via localStorage.
 * Options: 'SUCCESS_DATA' | 'SUCCESS_EMPTY' | 'FAILURE'
 */
export const API_SCENARIO = localStorage.getItem('MOCK_API_SCENARIO') || 'SUCCESS_DATA';

/**
 * Simulates a GET /api/credentials call.
 * Returns a Promise that resolves or rejects after a delay based on the active scenario.
 */
export const fetchMockCredentials = () => {
  return new Promise((resolve, reject) => {
    // Artificial loading delay of 800ms to test loading visual states
    setTimeout(() => {
      const scenario = localStorage.getItem('MOCK_API_SCENARIO') || API_SCENARIO;

      if (scenario === 'FAILURE') {
        reject(new Error('Failed to fetch credentials. Server returned 500 Internal Server Error.'));
      } else if (scenario === 'SUCCESS_EMPTY') {
        resolve([]);
      } else {
        resolve(MOCK_CREDENTIALS);
      }
    }, 800);
  });
};
