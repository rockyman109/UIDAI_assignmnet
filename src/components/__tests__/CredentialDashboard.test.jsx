import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { useSelector, useDispatch } from 'react-redux';
import CredentialDashboard from '../CredentialDashboard';
import { fetchCredentials } from '../../features/credentials/credentialsSlice';

// Mock react-redux hooks to isolate dashboard rendering states
jest.mock('react-redux', () => ({
  useSelector: jest.fn(),
  useDispatch: jest.fn()
}));

// Mock the async thunk action creator
jest.mock('../../features/credentials/credentialsSlice', () => ({
  fetchCredentials: jest.fn(() => ({ type: 'credentials/fetchCredentials' }))
}));

describe('CredentialDashboard Component', () => {
  const mockDispatch = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    useDispatch.mockReturnValue(mockDispatch);
  });

  test('asserts LOADING state: renders skeletal loading cards and appropriate status text', () => {
    // Mock slice in loading state
    useSelector.mockReturnValue({
      items: [],
      status: 'loading',
      error: null,
      isOfflineFallback: false
    });

    render(<CredentialDashboard />);

    // Check loading info text
    expect(screen.getByText(/Synchronizing secure credential vault/i)).toBeInTheDocument();
    
    // Check if three skeletons are rendered
    const skeletons = screen.getAllByTestId('skeleton-card');
    expect(skeletons).toHaveLength(3);
  });

  test('asserts ERROR state: renders error screen with a "Retry" button that re-dispatches fetch thunk', () => {
    const errorMsg = 'Vault server returned 503 Service Unavailable';
    
    // Mock slice in failed state
    useSelector.mockReturnValue({
      items: [],
      status: 'failed',
      error: errorMsg,
      isOfflineFallback: false
    });

    render(<CredentialDashboard />);

    // Check error screen details
    expect(screen.getByTestId('error-state')).toBeInTheDocument();
    expect(screen.getByText('Vault Connection Failed')).toBeInTheDocument();
    expect(screen.getByText(errorMsg)).toBeInTheDocument();

    // Verify Retry button click re-dispatches the fetch thunk
    const retryBtn = screen.getByTestId('retry-button');
    expect(retryBtn).toBeInTheDocument();
    
    fireEvent.click(retryBtn);
    expect(mockDispatch).toHaveBeenCalledTimes(2); // Once in useEffect on mount, once on Retry click
  });

  test('asserts EMPTY state: renders empty status warning when fetch succeeds with zero items', () => {
    // Mock slice in succeeded state with empty array
    useSelector.mockReturnValue({
      items: [],
      status: 'succeeded',
      error: null,
      isOfflineFallback: false
    });

    render(<CredentialDashboard />);

    // Verify empty state warning details
    expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    expect(screen.getByText('Wallet Empty')).toBeInTheDocument();
    expect(screen.getByText(/No verifiable credentials found/i)).toBeInTheDocument();
  });

  test('asserts SUCCESS state: renders credential cards list in the responsive grid', () => {
    const mockCredentials = [
      {
        id: '1',
        type: 'Aadhaar Card',
        holderName: 'Aarav Sharma',
        issueDate: '2024-05-15',
        status: 'Active',
        sensitiveLabel: 'Aadhaar Number',
        sensitiveValue: '1234-5678-9012'
      },
      {
        id: '2',
        type: 'Driving License',
        holderName: 'Aarav Sharma',
        issueDate: '2022-10-10',
        status: 'Active',
        sensitiveLabel: 'License Number',
        sensitiveValue: 'DL-987654321'
      }
    ];

    // Mock slice in succeeded state with items
    useSelector.mockReturnValue({
      items: mockCredentials,
      status: 'succeeded',
      error: null,
      isOfflineFallback: false
    });

    render(<CredentialDashboard />);

    // Check header counter
    expect(screen.getByText('2 Credentials')).toBeInTheDocument();

    // Verify both cards are rendered in the grid
    const cards = screen.getAllByTestId('credential-card');
    expect(cards).toHaveLength(2);
    expect(screen.getByText('Aadhaar Card')).toBeInTheDocument();
    expect(screen.getByText('Driving License')).toBeInTheDocument();
  });
});
