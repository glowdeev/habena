import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { TextArea } from "./TextArea";

const meta = {
  title: "Atoms/TextArea",
  component: TextArea,
  args: { label: "Note", placeholder: "Add a note for the team" },
  decorators: [
    (Story) => (
      <div className="w-[361px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TextArea>;

type Story = StoryObj<typeof meta>;

const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole("textbox", { name: "Note" });
    await userEvent.type(textarea, "Morning meetings, please");
    await expect(textarea).toHaveValue("Morning meetings, please");
  },
};

const Filled: Story = {
  args: {
    defaultValue: "Morning meetings, please. Share the notes if possible.",
  },
};

const HelperText: Story = {
  args: { helperText: "The team reads this before the review." },
};

const Invalid: Story = {
  args: { errorMessage: "Write at least 10 characters" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole("textbox", { name: "Note" });
    await expect(textarea).toHaveAttribute("aria-invalid", "true");
    await expect(textarea).toHaveAccessibleDescription(
      "Write at least 10 characters",
    );
  },
};

const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: "Note" })).toBeDisabled();
  },
};

export default meta;
export { Default, Disabled, Filled, HelperText, Invalid };
