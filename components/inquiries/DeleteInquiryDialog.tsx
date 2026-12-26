"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Loader2 } from "lucide-react";
import type { Inquiry } from "@/lib/types";
import { INQUIRIES_CHANGED_EVENT } from "@/lib/utils/inquiries";

interface DeleteInquiryDialogProps {
  inquiry: Inquiry;
  onClose: () => void;
  onDeleted: () => void;
}

// Mount to open, unmount to close.
export default function DeleteInquiryDialog({ inquiry, onClose, onDeleted }: DeleteInquiryDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // The native modal keeps focus inside and closes on Escape
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const handleDelete = async () => {
    setDeleting(true);
    setFailed(false);
    try {
      await axios.delete(`/api/inquiries/${inquiry.id}`);
    } catch (error) {
      // 404 means a colleague already deleted it, which is the outcome we want
      if (!axios.isAxiosError(error) || error.response?.status !== 404) {
        console.error("Failed to delete inquiry", error);
        setFailed(true);
        setDeleting(false);
        return;
      }
    }
    window.dispatchEvent(new Event(INQUIRIES_CHANGED_EVENT));
    onDeleted();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-inquiry-title"
      aria-describedby="delete-inquiry-text"
      onCancel={(e) => {
        e.preventDefault();
        if (!deleting) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm p-6 rounded-[18px] bg-[#0D0D0D] border border-[#262626] text-white backdrop:bg-black/70"
    >
      <h2 id="delete-inquiry-title" className="text-lg font-semibold">Delete this inquiry?</h2>
      <div id="delete-inquiry-text" className="mt-2 text-sm text-gray-400">
        <p className="break-words text-gray-300">{inquiry.name}</p>
        <p className="mt-1">This cannot be undone.</p>
      </div>
      {failed && <p role="alert" className="mt-4 text-sm text-red-400">Could not delete. Please try again.</p>}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          autoFocus
          disabled={deleting}
          onClick={onClose}
          className="min-h-11 px-4 rounded-xl border border-[#262626] text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 disabled:opacity-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={handleDelete}
          className="min-h-11 px-4 inline-flex items-center justify-center rounded-xl bg-red-600 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
        >
          {deleting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Delete
        </button>
      </div>
    </dialog>
  );
}
