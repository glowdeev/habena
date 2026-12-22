import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "./Field";
import { Input } from "./Input";

const meta = {
  title: "Atoms/Field",
  component: Field,
} satisfies Meta<typeof Field>;

type Story = StoryObj<typeof meta>;

const Default: Story = {
  render: () => (
    <FieldGroup className="w-72">
      <Field>
        <FieldContent>
          <FieldLabel htmlFor="title">Project name</FieldLabel>
        </FieldContent>
        <Input id="title" placeholder="Website redesign" />
        <FieldDescription>Shown on the project card.</FieldDescription>
      </Field>
    </FieldGroup>
  ),
};

const Invalid: Story = {
  render: () => (
    <FieldGroup className="w-72">
      <Field data-invalid>
        <FieldContent>
          <FieldLabel htmlFor="budget">Budget</FieldLabel>
        </FieldContent>
        <Input id="budget" aria-invalid defaultValue="-4" />
        <FieldError
          errors={[{ message: "Budget must be greater than zero" }]}
        />
      </Field>
    </FieldGroup>
  ),
};

export default meta;
export { Default, Invalid };
