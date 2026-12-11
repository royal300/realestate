"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitEnquiry, type EnquiryState } from "@/app/actions";

export function EnquiryForm({ propertyId, defaultMessage = "" }: { propertyId?: number; defaultMessage?: string }) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, {});

  if (state.ok)
    return (
      <div className="rounded-lg bg-sage/60 p-5 text-center" role="status">
        <CheckCircle2 className="mx-auto size-8 text-forest" />
        <p className="mt-2 font-semibold">Thank you — your enquiry has been received.</p>
        <p className="mt-1 text-sm text-muted">Our property team will contact you shortly.</p>
      </div>
    );

  return (
    <form action={action} className="space-y-3">
      {propertyId && <input type="hidden" name="propertyId" value={propertyId} />}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div>
        <label htmlFor="eq-name" className="sr-only">Your name</label>
        <input id="eq-name" name="name" required maxLength={120} placeholder="Your name *" autoComplete="name" className="input" />
      </div>
      <div>
        <label htmlFor="eq-phone" className="sr-only">Phone number</label>
        <input id="eq-phone" name="phone" type="tel" required placeholder="Phone number *" autoComplete="tel" className="input" />
      </div>
      <div>
        <label htmlFor="eq-email" className="sr-only">Email</label>
        <input id="eq-email" name="email" type="email" placeholder="Email (optional)" autoComplete="email" className="input" />
      </div>
      <div>
        <label htmlFor="eq-msg" className="sr-only">Message</label>
        <textarea id="eq-msg" name="message" rows={3} maxLength={2000} defaultValue={defaultMessage} placeholder="Message" className="input resize-none" />
      </div>
      {state.error && <p className="text-sm text-red-700" role="alert">{state.error}</p>}
      <button disabled={pending} className="btn btn-primary w-full py-3">{pending ? "Sending…" : "Send enquiry"}</button>
      <p className="text-center text-[11px] text-muted">By submitting, you agree to be contacted about this enquiry.</p>
    </form>
  );
}
