import { VideoExtraction } from '../types';

const reactMarkdown = `# React in 100 Seconds

**Channel:** Fireship
**Duration:** 2:28
**Published:** January 12, 2022
**Views:** 1.8M views
**URL:** https://www.youtube.com/watch?v=Tn6-PIqc4UM

---

## Summary

A lightning-fast introduction to React — the most popular JavaScript library for building user interfaces. Learn why React exists, how it works, and why millions of developers use it.

## Timestamps

- [0:00](#) Introduction - What is React?
- [0:18](#) The Problem React Solves
- [0:45](#) JSX - JavaScript + HTML
- [1:10](#) Components and Props
- [1:38](#) State and Re-rendering
- [2:05](#) The Virtual DOM
- [2:20](#) Conclusion & Next Steps

## Key Concepts

- **JSX** — Write HTML directly inside JavaScript
- **Components** — Reusable, isolated UI building blocks
- **Props** — Pass data down the component tree
- **State** — Reactive data that triggers re-renders
- **Virtual DOM** — React's diffing engine for efficient updates
- **Hooks** — useState, useEffect, and custom hooks

## Transcript Highlights

> "React is a JavaScript library for building user interfaces. It was created at Facebook and released in 2013."

> "Instead of building a complex UI all at once, React lets you break it down into small, reusable components."

> "When state changes, React re-renders only the parts of the DOM that actually changed — making it blazing fast."

## Code Snippets

\`\`\`jsx
function Counter() {
  const [count, setCount] = React.useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
\`\`\`

## Tags

\`react\` \`javascript\` \`frontend\` \`web-development\` \`fireship\`
`;

const nextjsMarkdown = `# Next.js 14 Full Tutorial - Get Started in 15 Minutes

**Channel:** Traversy Media
**Duration:** 15:42
**Published:** November 5, 2023
**Views:** 892K views
**URL:** https://www.youtube.com/watch?v=ZVnjOPwW4ZA

---

## Summary

Comprehensive beginner-friendly tutorial on Next.js 14, covering the App Router, Server Components, data fetching, and deployment to Vercel. Perfect for developers transitioning from React.

## Timestamps

- [0:00](#) Introduction & Prerequisites
- [1:15](#) Project Setup with create-next-app
- [2:30](#) App Router vs Pages Router
- [4:00](#) Server vs Client Components
- [6:20](#) Layouts and Nested Routes
- [8:45](#) Data Fetching Strategies
- [11:00](#) API Routes & Server Actions
- [13:30](#) Deployment to Vercel
- [15:00](#) Wrap Up

## Key Concepts

- **App Router** — File-based routing with the \`app/\` directory
- **Server Components** — Components rendered on the server by default
- **Client Components** — Use \`"use client"\` directive for interactivity
- **Layouts** — Shared UI that wraps multiple pages
- **Server Actions** — Functions that run on the server from client events
- **Static & Dynamic Rendering** — Next.js automatically optimizes rendering

## Transcript Highlights

> "Next.js 14 brings the App Router to production-ready status with massive improvements to performance and developer experience."

> "The biggest mental shift is understanding when to use Server Components versus Client Components."

## Code Snippets

\`\`\`tsx
// app/page.tsx - Server Component by default
async function HomePage() {
  const data = await fetch('https://api.example.com/posts');
  const posts = await data.json();

  return (
    <main>
      {posts.map(post => <PostCard key={post.id} post={post} />)}
    </main>
  );
}
\`\`\`

## Tags

\`nextjs\` \`react\` \`fullstack\` \`vercel\` \`tutorial\`
`;

const typescriptMarkdown = `# TypeScript Full Course for Beginners

**Channel:** Dave Gray
**Duration:** 8:09:14
**Published:** March 20, 2023
**Views:** 645K views
**URL:** https://www.youtube.com/watch?v=gieEQFIfgYc

---

## Summary

Complete TypeScript course from zero to advanced. Covers all TypeScript fundamentals, generics, utility types, and integration with React and Node.js projects.

## Timestamps

- [0:00](#) Introduction
- [0:45](#) What is TypeScript?
- [15:00](#) Basic Types
- [45:00](#) Functions & Type Annotations
- [1:20:00](#) Interfaces vs Type Aliases
- [2:00:00](#) Generics
- [3:00:00](#) Utility Types
- [4:30:00](#) TypeScript with React
- [6:00:00](#) TypeScript with Node.js
- [8:00:00](#) Advanced Patterns

## Key Concepts

- **Static Typing** — Catch errors at compile time, not runtime
- **Interfaces** — Define the shape of objects
- **Generics** — Write reusable, type-safe functions and components
- **Utility Types** — \`Partial\`, \`Required\`, \`Pick\`, \`Omit\`, \`Record\`
- **Type Guards** — Narrow types at runtime safely
- **Enums** — Named constants for better readability

## Transcript Highlights

> "TypeScript is not a different language — it's JavaScript with superpowers. Every valid JavaScript file is a valid TypeScript file."

> "The goal isn't to add types everywhere. It's to add just enough types that your editor can help you."

## Code Snippets

\`\`\`typescript
interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'moderator';
}

function getDisplayName<T extends { name: string }>(item: T): string {
  return item.name;
}
\`\`\`

## Tags

\`typescript\` \`javascript\` \`programming\` \`beginners\` \`dave-gray\`
`;

const tailwindMarkdown = `# Tailwind CSS Crash Course

**Channel:** Traversy Media
**Duration:** 1:37:55
**Published:** February 8, 2023
**Views:** 1.1M views
**URL:** https://www.youtube.com/watch?v=dFgzHOX84xQ

---

## Summary

Learn Tailwind CSS from scratch in this crash course. Covers utility-first philosophy, responsive design, dark mode, custom configuration, and building real components.

## Timestamps

- [0:00](#) Introduction
- [2:00](#) What is Tailwind CSS?
- [5:30](#) Installation & Setup
- [12:00](#) Utility Classes Overview
- [25:00](#) Flexbox & Grid
- [40:00](#) Responsive Design
- [55:00](#) Dark Mode
- [1:05:00](#) Custom Configuration
- [1:20:00](#) Building a Landing Page
- [1:35:00](#) Wrap Up

## Key Concepts

- **Utility-First** — Apply pre-built classes directly in HTML
- **Responsive Prefixes** — \`sm:\`, \`md:\`, \`lg:\`, \`xl:\`, \`2xl:\`
- **Dark Mode** — \`dark:\` variant for dark theme support
- **JIT Engine** — Just-in-time compilation for faster builds
- **Custom Config** — Extend the default theme in \`tailwind.config.js\`
- **@apply Directive** — Extract repeated utilities into CSS classes

## Transcript Highlights

> "Tailwind solves the hardest problem in CSS: naming things. You never have to invent class names again."

> "It looks verbose at first, but once you get used to it, you'll never want to go back."

## Code Snippets

\`\`\`html
<div class="flex items-center gap-4 p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
  <img class="w-16 h-16 rounded-full object-cover" src="avatar.jpg" alt="User" />
  <div>
    <h2 class="text-xl font-bold text-gray-900 dark:text-white">John Doe</h2>
    <p class="text-sm text-gray-500 dark:text-gray-400">Software Engineer</p>
  </div>
</div>
\`\`\`

## Tags

\`tailwindcss\` \`css\` \`frontend\` \`design\` \`responsive\`
`;

export const mockHistory: VideoExtraction[] = [
  {
    id: '1',
    url: 'https://www.youtube.com/watch?v=Tn6-PIqc4UM',
    videoId: 'Tn6-PIqc4UM',
    title: 'React in 100 Seconds',
    description: 'A lightning-fast introduction to React — the most popular JavaScript library for building user interfaces.',
    thumbnail: 'https://img.youtube.com/vi/Tn6-PIqc4UM/maxresdefault.jpg',
    duration: '2:28',
    channel: 'Fireship',
    publishedAt: 'January 12, 2022',
    extractedAt: '2024-03-15T10:23:00Z',
    markdown: reactMarkdown,
    tags: ['react', 'javascript', 'frontend', 'web-development'],
    views: '1.8M views',
  },
  {
    id: '2',
    url: 'https://www.youtube.com/watch?v=ZVnjOPwW4ZA',
    videoId: 'ZVnjOPwW4ZA',
    title: 'Next.js 14 Full Tutorial - Get Started in 15 Minutes',
    description: 'Comprehensive beginner-friendly tutorial on Next.js 14, covering the App Router, Server Components, and deployment.',
    thumbnail: 'https://img.youtube.com/vi/ZVnjOPwW4ZA/maxresdefault.jpg',
    duration: '15:42',
    channel: 'Traversy Media',
    publishedAt: 'November 5, 2023',
    extractedAt: '2024-03-14T14:45:00Z',
    markdown: nextjsMarkdown,
    tags: ['nextjs', 'react', 'fullstack', 'vercel'],
    views: '892K views',
  },
  {
    id: '3',
    url: 'https://www.youtube.com/watch?v=gieEQFIfgYc',
    videoId: 'gieEQFIfgYc',
    title: 'TypeScript Full Course for Beginners',
    description: 'Complete TypeScript course from zero to advanced, covering all fundamentals, generics, utility types, and React integration.',
    thumbnail: 'https://img.youtube.com/vi/gieEQFIfgYc/maxresdefault.jpg',
    duration: '8:09:14',
    channel: 'Dave Gray',
    publishedAt: 'March 20, 2023',
    extractedAt: '2024-03-13T09:15:00Z',
    markdown: typescriptMarkdown,
    tags: ['typescript', 'javascript', 'programming'],
    views: '645K views',
  },
  {
    id: '4',
    url: 'https://www.youtube.com/watch?v=dFgzHOX84xQ',
    videoId: 'dFgzHOX84xQ',
    title: 'Tailwind CSS Crash Course',
    description: 'Learn Tailwind CSS from scratch: utility-first philosophy, responsive design, dark mode, and building real components.',
    thumbnail: 'https://img.youtube.com/vi/dFgzHOX84xQ/maxresdefault.jpg',
    duration: '1:37:55',
    channel: 'Traversy Media',
    publishedAt: 'February 8, 2023',
    extractedAt: '2024-03-12T16:30:00Z',
    markdown: tailwindMarkdown,
    tags: ['tailwindcss', 'css', 'frontend', 'design'],
    views: '1.1M views',
  },
];
