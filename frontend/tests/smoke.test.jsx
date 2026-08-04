/**
 * Smoke test — verifies Vitest + RTL is configured correctly.
 * Will be replaced/extended in Phase 4.
 */
import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';

function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
}

describe('Test Infrastructure', () => {
  test('Vitest is configured and running', () => {
    expect(true).toBe(true);
  });

  test('React Testing Library renders components', () => {
    render(<Greeting name="World" />);
    expect(screen.getByText('Hello, World!')).toBeInTheDocument();
  });
});
