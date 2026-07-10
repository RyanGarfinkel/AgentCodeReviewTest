import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import Home from './page';

const mockEntry = {
	word: 'hello',
	phonetic: '/həˈloʊ/',
	meanings: [
		{
			partOfSpeech: 'exclamation',
			definitions: [{ definition: 'Used as a greeting.', example: 'hello there!' }],
		},
	],
};

describe('Home', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
	});

	it('renders the search input and button', () => {
		render(<Home />);

		expect(screen.getByPlaceholderText('Look up a word...')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
	});

	it('does not call fetch when submitting an empty query', async () => {
		const fetchSpy = vi.fn();
		global.fetch = fetchSpy as unknown as typeof fetch;
		const user = userEvent.setup();

		render(<Home />);
		await user.click(screen.getByRole('button', { name: 'Search' }));

		expect(fetchSpy).not.toHaveBeenCalled();
	});

	it('displays definitions after a successful lookup', async () => {
		global.fetch = vi.fn().mockResolvedValue({
			ok: true,
			json: async () => [mockEntry],
		}) as unknown as typeof fetch;
		const user = userEvent.setup();

		render(<Home />);
		await user.type(screen.getByPlaceholderText('Look up a word...'), 'hello');
		await user.click(screen.getByRole('button', { name: 'Search' }));

		console.log((global.fetch as ReturnType<typeof vi.fn>).mock.calls[0][0]);

		expect(await screen.findByText('hello')).toBeInTheDocument();
		expect(screen.getByText('/həˈloʊ/')).toBeInTheDocument();
		expect(screen.getByText('exclamation')).toBeInTheDocument();
		expect(screen.getByText('Used as a greeting.')).toBeInTheDocument();
	});

	it('shows a not-found message for a 404 response', async () => {
		global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404 }) as unknown as typeof fetch;
		const user = userEvent.setup();

		render(<Home />);
		await user.type(screen.getByPlaceholderText('Look up a word...'), 'asdkfjasldkfj');
		await user.click(screen.getByRole('button', { name: 'Search' }));

		expect(await screen.findByText('No definitions found for that word.')).toBeInTheDocument();
	});

	it('shows a generic error message when the request fails', async () => {
		global.fetch = vi.fn().mockRejectedValue(new Error('network down')) as unknown as typeof fetch;
		const user = userEvent.setup();

		render(<Home />);
		await user.type(screen.getByPlaceholderText('Look up a word...'), 'hello');
		await user.click(screen.getByRole('button', { name: 'Search' }));

		expect(await screen.findByText('network down')).toBeInTheDocument();
	});

	it('disables the search button while loading', async () => {
		let resolveFetch: (value: Partial<Response>) => void = () => {};
		global.fetch = vi.fn(() => new Promise((resolve) => {
			resolveFetch = resolve;
		})) as unknown as typeof fetch;
		const user = userEvent.setup();

		render(<Home />);
		await user.type(screen.getByPlaceholderText('Look up a word...'), 'hello');
		await user.click(screen.getByRole('button', { name: 'Search' }));

		const loadingButton = await screen.findByRole('button', { name: 'Searching...' });
		expect(loadingButton).toBeDisabled();

		resolveFetch({ ok: true, json: async () => [mockEntry] });
		await waitFor(() => expect(screen.getByRole('button', { name: 'Search' })).not.toBeDisabled());
	});
});
