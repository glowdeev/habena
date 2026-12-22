import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";

import { IconOutlineArrowRight } from "../icons/outline/arrows/IconOutlineArrowRight";
import { IconOutlinePlus } from "../icons/outline/general/IconOutlinePlus";
import { Button } from "./Button";

const meta = {
  title: "Atoms/Button",
  component: Button,
  args: { children: "Save project", onClick: fn() },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "default",
        "destructive",
        "outline",
        "secondary",
        "ghost",
        "link",
      ],
    },
    hierarchy: {
      control: "select",
      options: ["primary", "secondary", "tertiary", "text", "destructive"],
    },
    size: {
      control: "select",
      options: [
        "default",
        "sm",
        "lg",
        "icon",
        "small",
        "medium",
        "large",
        "fullWidth",
      ],
    },
    provider: { control: "select", options: ["apple", "google", "facebook"] },
  },
} satisfies Meta<typeof Button>;

type Story = StoryObj<typeof meta>;

const Default: Story = {};

const Secondary: Story = { args: { variant: "secondary" } };

const Destructive: Story = { args: { variant: "destructive" } };

const Outline: Story = { args: { variant: "outline" } };

const Ghost: Story = { args: { variant: "ghost" } };

const Link: Story = { args: { variant: "link" } };

const Small: Story = { args: { size: "sm" } };

const Large: Story = { args: { size: "lg" } };

const Disabled: Story = { args: { disabled: true } };

const KitPrimary: Story = {
  args: { hierarchy: "primary" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save project" }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

const KitSecondary: Story = { args: { hierarchy: "secondary" } };

const KitTertiary: Story = { args: { hierarchy: "tertiary" } };

const KitText: Story = { args: { hierarchy: "text" } };

const KitDestructive: Story = {
  args: { hierarchy: "destructive", children: "Delete project" },
};

const KitSizes: Story = {
  render: (args) => (
    <div className="gap-space-4 flex flex-col items-start">
      <Button {...args} size="small" />
      <Button {...args} size="medium" />
      <Button {...args} size="large" />
      <Button {...args} size="fullWidth" />
    </div>
  ),
  args: { hierarchy: "primary" },
};

const KitLeadingIcon: Story = {
  args: {
    hierarchy: "secondary",
    children: (
      <>
        <IconOutlinePlus aria-hidden />
        Add to list
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const style = getComputedStyle(
      canvas.getByRole("button", { name: "Add to list" }),
    );
    await expect([style.paddingLeft, style.paddingRight]).toEqual([
      "24px",
      "24px",
    ]);
  },
};

const KitTrailingIcon: Story = {
  args: {
    hierarchy: "primary",
    children: (
      <>
        Continue
        <IconOutlineArrowRight aria-hidden />
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const style = getComputedStyle(
      canvas.getByRole("button", { name: "Continue" }),
    );
    await expect([style.paddingLeft, style.paddingRight]).toEqual([
      "24px",
      "20px",
    ]);
  },
};

const KitSmallLeadingIcon: Story = {
  args: {
    hierarchy: "tertiary",
    size: "small",
    children: (
      <>
        <IconOutlinePlus aria-hidden />
        Add
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const style = getComputedStyle(canvas.getByRole("button", { name: "Add" }));
    await expect([style.paddingLeft, style.paddingRight]).toEqual([
      "8px",
      "12px",
    ]);
  },
};

const KitIconOnly: Story = {
  args: {
    hierarchy: "primary",
    size: "medium",
    "aria-label": "Add project",
    children: <IconOutlinePlus aria-hidden />,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Add project" });
    await expect(getComputedStyle(button).padding).toBe("8px");
    await expect(button.getBoundingClientRect().height).toBe(40);
  },
};

const KitLoading: Story = {
  args: { hierarchy: "primary", isLoading: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Save project" });
    await expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

const KitLoadingLarge: Story = {
  args: { hierarchy: "secondary", size: "large", isLoading: true },
};

const KitDisabled: Story = {
  args: { hierarchy: "primary", disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Save project" }),
    ).toBeDisabled();
  },
};

const KitLink: Story = {
  args: {
    hierarchy: "primary",
    size: "fullWidth",
    asChild: true,
    children: <a href="#project">Open project</a>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("link", { name: "Open project" }),
    ).toHaveAttribute("data-slot", "button");
  },
};

const KitLinkDisabled: Story = {
  args: {
    hierarchy: "primary",
    size: "medium",
    asChild: true,
    disabled: true,
    children: <a href="#project">Open project</a>,
  },
  play: async ({ args, canvasElement }) => {
    const link = within(canvasElement).getByRole("link", {
      name: "Open project",
    });
    await expect(link).toHaveAttribute("aria-disabled", "true");
    // The disabled look turns off pointer events, so the click is dispatched directly.
    const followed = fireEvent.click(link);
    await expect(followed).toBe(false);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

const KitLinkWithIcon: Story = {
  args: {
    hierarchy: "secondary",
    size: "medium",
    asChild: true,
    children: (
      <a href="#new">
        <IconOutlinePlus aria-hidden />
        New project
      </a>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const style = getComputedStyle(
      canvas.getByRole("link", { name: "New project" }),
    );
    await expect([style.paddingLeft, style.paddingRight]).toEqual([
      "24px",
      "24px",
    ]);
  },
};

const SingleSignOn: Story = {
  render: (args) => (
    <div className="gap-space-4 flex w-[361px] flex-col">
      <Button {...args} provider="apple">
        Continue with Apple
      </Button>
      <Button {...args} provider="google">
        Continue with Google
      </Button>
      <Button {...args} provider="facebook">
        Continue with Facebook
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Continue with Google" }),
    ).toBeVisible();
  },
};

const SingleSignOnDisabled: Story = {
  args: {
    provider: "google",
    disabled: true,
    children: "Continue with Google",
  },
};

export default meta;
export {
  Default,
  Destructive,
  Disabled,
  Ghost,
  KitDestructive,
  KitDisabled,
  KitIconOnly,
  KitLeadingIcon,
  KitLink,
  KitLinkDisabled,
  KitLinkWithIcon,
  KitSmallLeadingIcon,
  KitLoading,
  KitLoadingLarge,
  KitPrimary,
  KitSecondary,
  KitSizes,
  KitTertiary,
  KitText,
  KitTrailingIcon,
  Large,
  Link,
  Outline,
  Secondary,
  SingleSignOn,
  SingleSignOnDisabled,
  Small,
};
