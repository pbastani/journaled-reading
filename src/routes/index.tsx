import { createFileRoute } from "@tanstack/react-router";
import { ReaderApp } from "@/components/journal/reader";

export const Route = createFileRoute("/")({ component: ReaderApp });
