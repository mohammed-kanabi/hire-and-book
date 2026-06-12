import { forwardRef, useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

import { Input, type InputProps } from "@/components/forms";

export type PasswordInputProps = Omit<InputProps, "type" | "rightIcon" | "leftIcon">;

/** Password field with a show/hide visibility toggle. */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  (props, ref) => {
    const [visible, setVisible] = useState(false);
    return (
      <Input
        ref={ref}
        type={visible ? "text" : "password"}
        leftIcon={<Lock className="h-4 w-4" />}
        rightIcon={
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="-m-2 rounded-md p-2 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none"
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        }
        {...props}
      />
    );
  },
);
PasswordInput.displayName = "PasswordInput";
