'use server';
/**
 * @fileOverview Content suggestion AI agent.
 *
 * - suggestContent - A function that suggests relevant accounts and posts to follow.
 * - SuggestContentInput - The input type for the suggestContent function.
 * - SuggestContentOutput - The return type for the suggestContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestContentInputSchema = z.object({
  userActivity: z
    .string()
    .describe(
      'A description of the user activity within the app, including followed accounts, liked posts, commented posts, shared posts, saved posts, and search queries.'
    ),
  interests: z
    .string()
    .describe('A description of the user interests based on their profile and activity.'),
});
export type SuggestContentInput = z.infer<typeof SuggestContentInputSchema>;

const SuggestContentOutputSchema = z.object({
  suggestedAccounts: z
    .array(z.string())
    .describe('A list of suggested account usernames to follow.'),
  suggestedPosts: z
    .array(z.string())
    .describe('A list of suggested post IDs to view.'),
});
export type SuggestContentOutput = z.infer<typeof SuggestContentOutputSchema>;

export async function suggestContent(input: SuggestContentInput): Promise<SuggestContentOutput> {
  return suggestContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestContentPrompt',
  input: {schema: SuggestContentInputSchema},
  output: {schema: SuggestContentOutputSchema},
  prompt: `You are a recommendation engine for a social media application.

You will receive information about a user's activity and interests, and you will suggest accounts and posts for them to follow.

User Activity: {{{userActivity}}}
User Interests: {{{interests}}}

Suggest accounts and posts that are relevant to the user's interests and activity.  The recommendation algorithm should favor new and old posts, even with low engagement.

Output the account usernames and post IDs as a JSON array.
`,
});

const suggestContentFlow = ai.defineFlow(
  {
    name: 'suggestContentFlow',
    inputSchema: SuggestContentInputSchema,
    outputSchema: SuggestContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
