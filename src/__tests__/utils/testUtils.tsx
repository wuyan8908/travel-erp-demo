import React from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { MockedProvider, MockedResponse } from '@apollo/client/testing';
import { ReactElement } from 'react';

// This type allows for custom render options
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  mocks?: MockedResponse[];
  addTypename?: boolean;
}

// Custom render function that includes Apollo MockedProvider
const customRender = (
  ui: ReactElement,
  { mocks = [], addTypename = false, ...renderOptions }: CustomRenderOptions = {}
) => {
  const Wrapper = ({ children }: { children?: React.ReactNode }) => {
    return (
      <MockedProvider mocks={mocks} addTypename={addTypename}>
        {children}
      </MockedProvider>
    );
  };

  return render(ui, { wrapper: Wrapper, ...renderOptions });
};

// Re-export everything
export * from '@testing-library/react';
export { customRender as render };

// Helper function to create a mock for GraphQL operations
export const createMockResponse = (
  request: any,
  result: any,
  error?: any
): MockedResponse => ({
  request,
  result: error ? undefined : { data: result },
  error,
});

// Helper function to wait for Apollo Client to finish loading
export const waitForApolloLoading = () => new Promise(resolve => setTimeout(resolve, 0));