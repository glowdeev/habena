import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "./Tabs";

const categories = ["All", "Design", "Research", "Planning", "Home"];

const meta = {
  title: "Atoms/Tabs",
  component: Tabs,
  args: { defaultValue: "projects", onValueChange: fn() },
  render: (args) => (
    <Tabs {...args} className="w-[480px]">
      <TabsList aria-label="Workspace sections">
        <TabsTrigger value="projects">Projects</TabsTrigger>
        <TabsTrigger value="tasks">Tasks</TabsTrigger>
      </TabsList>
      <TabsContent value="projects" className="py-space-4">
        All projects
      </TabsContent>
      <TabsContent value="tasks" className="py-space-4">
        All tasks
      </TabsContent>
    </Tabs>
  ),
} satisfies Meta<typeof Tabs>;

type Story = StoryObj<typeof meta>;

const Default: Story = {};

const SwitchesTab: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const tasks = canvas.getByRole("tab", { name: "Tasks" });

    await userEvent.click(tasks);
    await expect(tasks).toHaveAttribute("aria-selected", "true");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("tasks");
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("All tasks");

    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("tab", { name: "Projects" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  },
};

// The panel holds a full-size card with a background, as a page section does.
const KeyboardFocusesPanel: Story = {
  render: (args) => (
    <Tabs {...args} className="w-[480px]">
      <TabsList aria-label="Workspace sections">
        <TabsTrigger value="projects">Projects</TabsTrigger>
        <TabsTrigger value="tasks">Tasks</TabsTrigger>
      </TabsList>
      <TabsContent value="projects">
        <div className="bg-semantic-bg-surface p-space-4 h-[160px] w-full">
          All projects
        </div>
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole("tab", { name: "Projects" }));
    await userEvent.tab();
    const panel = canvas.getByRole("tabpanel");
    await expect(panel).toHaveFocus();
    const style = getComputedStyle(panel);
    await expect(style.outlineStyle).toBe("solid");
    await expect(style.outlineWidth).toBe("2px");
    await expect(style.outlineOffset).toBe("2px");
  },
};

// Tabs as navigation links: fixed 125px tabs with a 32px gap; arrow keys only move focus.
const CategoryLinks: Story = {
  args: { defaultValue: undefined },
  render: function Render(args) {
    const [value, setValue] = useState("All");
    return (
      <Tabs
        {...args}
        value={value}
        onValueChange={setValue}
        activationMode="manual"
      >
        <TabsList aria-label="Categories" className="gap-space-8">
          {categories.map((category) => (
            <TabsTrigger
              key={category}
              value={category}
              asChild
              className="w-[125px] flex-none"
            >
              <a
                href={`#${category.toLowerCase()}`}
                onClick={(event) => {
                  event.preventDefault();
                  setValue(category);
                }}
              >
                {category}
              </a>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const planning = canvas.getByRole("tab", { name: "Planning" });

    await userEvent.click(planning);
    await expect(planning).toHaveAttribute("aria-selected", "true");
    await expect(planning).toHaveAttribute("href", "#planning");
  },
};

export default meta;
export { CategoryLinks, Default, KeyboardFocusesPanel, SwitchesTab };
