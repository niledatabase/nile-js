import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';
import * as client from '@niledatabase/client';

import SignUpForm from './SignUpForm';
import SlackSignInButton from './SlackSignInButton';
import GitHubSignInButton from './GitHubSignInButton';
import DiscordSignInButton from './DiscordSignInButton';
import GoogleLoginButton from './GoogleLoginButton';
import EmailSignInButton from './EmailSignIn/EmailSignInButton';
import SignOutButton from './SignOutButton';

describe('Form a11y and SSO button consolidation (#1067)', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('binds labels via FormLabel formItemId, sets email/password attributes, wires buttonText, and shows inline error alert', async () => {
    jest.spyOn(client.auth, 'signUp').mockResolvedValue({
      data: undefined,
      error: 'Email already taken',
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <SignUpForm
        disableQuery
        client={queryClient}
        buttonText="Create Account"
      />
    );

    const emailInput = screen.getByLabelText('Email') as HTMLInputElement;
    const passwordInput = screen.getByLabelText('Password') as HTMLInputElement;
    expect(emailInput.type).toBe('email');
    expect(emailInput.autocomplete).toBe('email');
    expect(passwordInput.autocomplete).toBe('new-password');

    // Label htmlFor must match input id (not literal field.name)
    const emailLabel = screen.getByText('Email') as HTMLLabelElement;
    expect(emailLabel.htmlFor).toBe(emailInput.id);
    expect(emailInput.id).not.toBe('email');

    fireEvent.change(emailInput, { target: { value: 'a@b.com' } });
    fireEvent.change(passwordInput, { target: { value: 'secret123' } });

    const submit = screen.getByRole('button', { name: 'Create Account' });
    fireEvent.click(submit);

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toBe('Email already taken');
    });
  });

  it('forwards auth/fetchUrl/baseUrl in SlackSignInButton without leaking DOM attributes and sets type="button"', async () => {
    const signInSpy = jest
      .spyOn(client.auth, 'signIn')
      .mockResolvedValue(undefined);

    const customAuth = { state: { baseUrl: 'https://custom.example.com' } };
    const { container } = render(
      <SlackSignInButton
        auth={customAuth}
        fetchUrl="/custom/slack"
        baseUrl="https://base.example.com"
        loading={false}
      />
    );

    const button = screen.getByRole('button') as HTMLButtonElement;
    expect(button.type).toBe('button');
    expect(button.hasAttribute('auth')).toBe(false);
    expect(button.hasAttribute('fetchUrl')).toBe(false);
    expect(button.hasAttribute('baseUrl')).toBe(false);
    expect(button.hasAttribute('loading')).toBe(false);
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true'
    );

    fireEvent.click(button);
    await waitFor(() => {
      expect(signInSpy).toHaveBeenCalledWith(
        'slack',
        expect.objectContaining({
          auth: customAuth,
          fetchUrl: '/custom/slack',
          baseUrl: 'https://base.example.com',
        }),
        undefined
      );
    });
  });

  it('supports asChild via Slottable, hides decorative icons, removes Discord title, and defaults type="button"', () => {
    render(
      <GitHubSignInButton asChild>
        <a href="/auth/github">Custom GitHub Link</a>
      </GitHubSignInButton>
    );
    const link = screen.getByRole('link', { name: 'Custom GitHub Link' });
    expect(link.getAttribute('href')).toBe('/auth/github');

    render(<GoogleLoginButton>Custom Google Label</GoogleLoginButton>);
    expect(screen.getByText('Custom Google Label')).toBeTruthy();

    const { container: discordContainer } = render(<DiscordSignInButton />);
    expect(discordContainer.querySelector('title')).toBeNull();
    expect(
      discordContainer.querySelector('svg')?.getAttribute('aria-hidden')
    ).toBe('true');

    const { container: emailBtn } = render(
      <EmailSignInButton email="a@b.com" />
    );
    expect(emailBtn.querySelector('button')?.getAttribute('type')).toBe(
      'button'
    );

    const { container: signOutBtn } = render(<SignOutButton />);
    expect(signOutBtn.querySelector('button')?.getAttribute('type')).toBe(
      'button'
    );
  });
});
