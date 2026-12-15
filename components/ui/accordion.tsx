"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";

export function AccordionList({
  items,
}: {
  items: { id: string; title: string; body: string }[];
}) {
  return (
    <Accordion.Root type="single" collapsible className="divide-y divide-line rounded-card border border-line bg-card">
      {items.map((item) => (
        <Accordion.Item key={item.id} value={item.id} className="px-5">
          <Accordion.Header>
            <Accordion.Trigger className="flex w-full items-center justify-between py-4 text-left font-semibold">
              {item.title}
              <ChevronDown className="h-4 w-4 transition group-data-[state=open]:rotate-180" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="pb-4 text-sm leading-6 text-foreground/75">{item.body}</Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
