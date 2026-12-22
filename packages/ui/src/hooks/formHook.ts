"use client";

import { createFormHook } from "@tanstack/react-form";

import { Checkbox } from "../atoms/Checkbox";
import { CheckboxCard } from "../atoms/CheckboxCard";
import { DatePicker } from "../atoms/DatePicker";
import { Dropdown } from "../atoms/Dropdown";
import { PinInput } from "../atoms/PinInput";
import { RadioGroup } from "../atoms/RadioButton";
import { TextArea } from "../atoms/TextArea";
import { TextField } from "../atoms/TextField";
import { Toggle } from "../atoms/Toggle";
import { fieldContext, formContext } from "./formContext";

const { useAppForm, withForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    Checkbox,
    CheckboxCard,
    DatePicker,
    Dropdown,
    PinInput,
    RadioGroup,
    TextArea,
    TextField,
    Toggle,
  },
  formComponents: {},
});

export { useAppForm, withForm };
