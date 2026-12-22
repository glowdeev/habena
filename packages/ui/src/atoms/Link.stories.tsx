import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { ProviderLink } from "../context/ContextLink";
import { Button } from "./Button";
import { Link } from "./Link";

const meta = {
  title: "Atoms/Link",
  component: Link,
  args: { href: "/favorites", children: "Favorites" },
} satisfies Meta<typeof Link>;

type Story = StoryObj<typeof meta>;

const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("link", { name: "Favorites" }),
    ).toHaveAttribute("href", "/favorites");
  },
};

const AsKitButton: Story = {
  render: (args) => (
    <Button hierarchy="primary" asChild>
      <Link {...args} />
    </Button>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("link", { name: "Favorites" }),
    ).toHaveAttribute("href", "/favorites");
  },
};

const navigate = fn();

const WithAppRouter: Story = {
  decorators: [
    (Story) => (
      <ProviderLink
        render={({ href, children, ...props }) => (
          <a
            {...props}
            href={href}
            onClick={(event) => {
              event.preventDefault();
              navigate(href);
            }}
          >
            {children}
          </a>
        )}
      >
        <Story />
      </ProviderLink>
    ),
  ],
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("link", { name: "Favorites" }),
    );
    await expect(navigate).toHaveBeenCalledWith("/favorites");
  },
};

export default meta;
export { AsKitButton, Default, WithAppRouter };
