import NextLink from "next/link";
import type { ComponentProps } from "react";

// Next.js prefetches every link that scrolls into view, and almost every page here is rendered
// on the server for each request, so one visit cost several renders of pages nobody opened.
// Links fetch their page when clicked instead. Use this in place of next/link (eslint enforces it).
export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}
