import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import App from './app';

describe('Component: App', () => {
  it('renders correctly', () => {
    render(<App />);

    expect(screen.getByRole('heading', {name: 'Six Cities'})).toBeInTheDocument();
    expect(screen.getByText('Project setup is ready.')).toBeInTheDocument();
  });
});
