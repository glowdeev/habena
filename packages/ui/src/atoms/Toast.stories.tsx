import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { Button } from "./Button";
import { toast, Toaster } from "./Toast";

const meta = {
  title: "Atoms/Toast",
  component: Toaster,
  render: (args) => (
    <>
      <Toaster {...args} />
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => toast.success("Project saved")}>Success</Button>
        <Button
          variant="outline"
          onClick={() =>
            toast.error("Payment failed", {
              description: "Check your card details and try again.",
            })
          }
        >
          Error
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toast.warning("Connection is slow", {
              description: "Some images may take longer to load.",
            })
          }
        >
          Warning
        </Button>
        <Button
          variant="outline"
          onClick={() => toast.info("A new version of this project is out.")}
        >
          Info
        </Button>
        <Button variant="ghost" onClick={() => toast("Profile updated")}>
          Default
        </Button>
      </div>
    </>
  ),
} satisfies Meta<typeof Toaster>;

type Story = StoryObj<typeof meta>;

const Default: Story = {};

const ShowsAndDismisses: Story = {
  args: { duration: 60000 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(canvas.getByRole("button", { name: "Error" }));
    await waitFor(() => expect(body.getByText("Payment failed")).toBeVisible());
    await expect(
      body.getByText("Check your card details and try again."),
    ).toBeVisible();

    await userEvent.click(body.getByRole("button", { name: "Dismiss" }));
    await waitFor(() => expect(body.queryByText("Payment failed")).toBeNull());
  },
};

export default meta;
export { Default, ShowsAndDismisses };
