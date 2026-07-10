'use client';

import { FormEvent, useState } from 'react';

interface Definition
{
	definition: string;
	example?: string;
}

interface Meaning
{
	partOfSpeech: string;
	definitions: Definition[];
}

interface DictionaryEntry
{
	word: string;
	phonetic?: string;
	meanings: Meaning[];
}

export default function Home()
{
	const [query, setQuery] = useState('');
	const [entries, setEntries] = useState<DictionaryEntry[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');

	const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		const word = query.trim();
		if(!word) return;

		setLoading(true);
		setError('');
		setEntries([]);

		try
		{
			const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);

			if(!response.ok)
			{
				throw new Error(response.status === 404 ? 'No definitions found for that word.' : 'Something went wrong. Please try again.');
			}

			const data: DictionaryEntry[] = await response.json();
			setEntries(data);
		}
		catch(err)
		{
			setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
		}
		finally
		{
			setLoading(false);
		}
	};

	return (
		<div className="flex flex-1 flex-col items-center bg-zinc-50 font-sans dark:bg-black">
			<main className="flex w-full max-w-2xl flex-col items-center gap-8 px-6 py-20">
				<h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">Dictionary</h1>

				<form onSubmit={handleSubmit} className="flex w-full gap-2">
					<input
						type="text"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder="Look up a word..."
						className="flex-1 rounded-full border border-black/[.08] bg-white px-5 py-3 text-black outline-none focus:border-black/[.2] dark:border-white/[.145] dark:bg-zinc-900 dark:text-zinc-50"
					/>
					<button
						type="submit"
						disabled={loading}
						className="rounded-full bg-foreground px-6 py-3 font-medium text-background transition-colors hover:bg-[#383838] disabled:opacity-50 dark:hover:bg-[#ccc]"
					>
						{loading ? 'Searching...' : 'Search'}
					</button>
				</form>

				{error && <p className="text-red-600 dark:text-red-400">{error}</p>}

				{entries.map((entry) => (
					<article
						key={entry.word}
						className="flex w-full flex-col gap-4 rounded-2xl border border-black/[.08] bg-white p-6 dark:border-white/[.145] dark:bg-zinc-900"
					>
						<div className="flex items-baseline gap-3">
							<h2 className="text-2xl font-semibold text-black dark:text-zinc-50">{entry.word}</h2>
							{entry.phonetic && <span className="text-zinc-500 dark:text-zinc-400">{entry.phonetic}</span>}
						</div>

						{entry.meanings.map((meaning, i) => (
							<div key={i} className="flex flex-col gap-2">
								<h3 className="text-sm font-medium italic text-zinc-600 dark:text-zinc-400">{meaning.partOfSpeech}</h3>
								<ol className="flex list-decimal flex-col gap-2 pl-5">
									{meaning.definitions.map((definition, j) => (
										<li key={j} className="text-black dark:text-zinc-50">
											{definition.definition}
											{definition.example && (
												<p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">&quot;{definition.example}&quot;</p>
											)}
										</li>
									))}
								</ol>
							</div>
						))}
					</article>
				))}
			</main>
		</div>
	);
}
