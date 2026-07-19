"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { mobileSchema } from "@/lib/schemas";
import type { OperatorId } from "@/lib/plans";
import { OperatorSelector } from "@/components/OperatorSelector";
import type { z } from "zod";

type MobileFormValues = z.infer<typeof mobileSchema>;

export function MobileNumberForm() {
  const router = useRouter();
  const [mobileValue, setMobileValue] = useState("");
  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm<MobileFormValues>({
    resolver: zodResolver(mobileSchema),
    mode: "onChange",
    defaultValues: { operator: "jio", mobile: "" },
  });

  const operator = watch("operator");
  const mobile = mobileValue;
  const mobileField = register("mobile");
  const mobileValid = /^[6-9]\d{9}$/.test(mobile);

  const submit = (values: MobileFormValues) => {
    sessionStorage.setItem("recharge-details", JSON.stringify(values));
    const query = new URLSearchParams({ mobile: values.mobile, operator: values.operator });
    router.push(`/plans?${query.toString()}`);
  };

  return (
    <form className="recharge-form" onSubmit={handleSubmit(submit)} noValidate>
      <h1>Mobile Recharge</h1>
      <OperatorSelector
        value={operator as OperatorId}
        onChange={(next) => setValue("operator", next, { shouldValidate: true })}
      />

      <label className="mobile-label" htmlFor="mobile">Mobile Number</label>
      <div className={`mobile-input ${errors.mobile ? "mobile-input--error" : ""}`}>
        <span>+91</span><i />
        <input
          {...mobileField}
          id="mobile"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          pattern="[6-9][0-9]{9}"
          maxLength={10}
          placeholder="XXXXX XXXXX"
          onInput={(event) => {
            const digits = event.currentTarget.value.replace(/\D/g, "").slice(0, 10);
            event.currentTarget.value = digits;
            setMobileValue(digits);
            setValue("mobile", digits, { shouldDirty: true, shouldValidate: true });
          }}
          aria-invalid={Boolean(errors.mobile)}
          aria-describedby="mobile-error"
        />
      </div>
      <p className="field-error" id="mobile-error" aria-live="polite">{mobile && !mobileValid ? "Enter a valid 10-digit Indian mobile number" : ""}</p>

      <button className="primary-button" disabled={!isValid || !mobileValid || isSubmitting} type="submit">
        {isSubmitting ? <><LoaderCircle className="spin" size={19} /> Checking</> : "Recharge"}
      </button>
    </form>
  );
}
