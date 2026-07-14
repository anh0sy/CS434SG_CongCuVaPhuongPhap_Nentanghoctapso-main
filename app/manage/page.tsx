"use client";

import React, { useState, useEffect } from "react";
import { FaRegCalendarAlt, FaStar } from "react-icons/fa";
import { v4 as uuidv4 } from "uuid";

type Note = {
  id: string;
  title: string;
  content: string;
  date: string;
  favorite?: boolean;
};

const NOTES_STORAGE_KEY = "notes-v2";

const SEED_NOTES: Note[] = [
  {
    id: uuidv4(),
    title: "Chuẩn bị thi CS434",
    content: "Ôn Prisma, Next.js API routes và thiết kế use case cho đồ án.",
    date: "10/7/2026",
    favorite: true,
  },
  {
    id: uuidv4(),
    title: "Meeting nhóm tuần 2",
    content:
      "Review module Lịch học + Thống kê, merge code lên main trước thứ Sáu.",
    date: "9/7/2026",
  },
  {
    id: uuidv4(),
    title: "Todo học tập",
    content: "Hoàn thiện trang Ghi chú, kết nối PostgreSQL Neon.",
    date: "8/7/2026",
  },
];

export default function ManageNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Note | null>(null);

  const [formTitle, setFormTitle] = useState("");
  const [formContent, setFormContent] = useState("");

  useEffect(() => {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setNotes(parsed);
          return;
        }
      } catch {}
    }

    setNotes(SEED_NOTES);
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(SEED_NOTES));
  }, []);

  const saveNotes = (next: Note[]) => {
    setNotes(next);
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next));
  };

  const openNewModal = () => {
    setEditing(null);
    setFormTitle("");
    setFormContent("");
    setShowModal(true);
  };

  const openEditModal = (note: Note) => {
    setEditing(note);
    setFormTitle(note.title);
    setFormContent(note.content);
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formTitle || !formContent)
      return alert("Vui lòng nhập đầy đủ thông tin");

    if (editing) {
      saveNotes(
        notes.map((n) =>
          n.id === editing.id
            ? { ...n, title: formTitle, content: formContent }
            : n
        )
      );
    } else {
      const newNote: Note = {
        id: uuidv4(),
        title: formTitle,
        content: formContent,
        date: new Date().toLocaleDateString("vi-VN"),
      };
      saveNotes([newNote, ...notes]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm("Xóa ghi chú?")) return;
    saveNotes(notes.filter((n) => n.id !== id));
  };

  const toggleFavorite = (id: string) => {
    saveNotes(
      notes.map((n) => (n.id === id ? { ...n, favorite: !n.favorite } : n))
    );
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white px-6 py-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-10">
          <h1 className="text-4xl font-extrabold text-[#00ff66] flex items-center gap-3">
            <span className="text-3xl">📝</span> QUẢN LÝ GHI CHÚ
          </h1>
          <button
            onClick={openNewModal}
            className="px-4 py-2 bg-[#00ff66] text-black font-bold rounded-lg shadow hover:opacity-90 mt-4 md:mt-0"
          >
            ➕ Thêm Ghi Chú Mới
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {notes.map((n) => (
            <div
              key={n.id}
              className="relative bg-[#0b1220] border border-gray-700 rounded-2xl p-6 shadow-xl"
            >
              <button
                onClick={() => toggleFavorite(n.id)}
                className="absolute top-4 right-4 text-yellow-400"
              >
                {n.favorite ? "⭐" : "☆"}
              </button>

              <h2 className="text-xl font-bold text-[#ffd700] flex items-center gap-2 mb-3">
                <FaRegCalendarAlt /> {n.title}
              </h2>

              <p className="text-[#cbd5e1] mb-3">{n.content}</p>
              <p className="text-[#7dd3fc]">Ngày tạo: {n.date}</p>

              <div className="flex gap-3 mt-5">
                <button
                  onClick={() => alert(`${n.title}\n\n${n.content}`)}
                  className="px-4 py-2 bg-[#a855f7] rounded-xl text-white font-bold hover:opacity-90"
                >
                  👁 Xem
                </button>
                <button
                  onClick={() => openEditModal(n)}
                  className="px-4 py-2 bg-[#00ff66] rounded-xl text-black font-bold hover:opacity-90"
                >
                  ✏ Sửa
                </button>
                <button
                  onClick={() => handleDelete(n.id)}
                  className="px-4 py-2 bg-red-600 rounded-xl text-white font-bold hover:opacity-90"
                >
                  🗑 Xóa
                </button>
              </div>
            </div>
          ))}
        </div>

        {notes.length === 0 && (
          <p className="text-center text-gray-300 mt-10">
            Không có ghi chú nào.
          </p>
        )}

        {/* MODAL */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#0f172a] text-white rounded-xl p-6 w-full max-w-lg border border-gray-700">
              <h3 className="text-2xl font-bold mb-4">
                {editing ? "Sửa ghi chú" : "Thêm ghi chú"}
              </h3>
              <div className="space-y-3">
                <input
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Tiêu đề"
                  className="w-full p-3 rounded bg-[#1e293b] border border-gray-600"
                />
                <textarea
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="Nội dung"
                  className="w-full p-3 rounded bg-[#1e293b] border border-gray-600 h-24"
                />
                <div className="flex justify-end gap-3 pt-3">
                  {editing && (
                    <button
                      onClick={() => handleDelete(editing.id)}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg"
                    >
                      Xóa
                    </button>
                  )}
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg"
                  >
                    Hủy
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-4 py-2 bg-[#00ff66] text-black font-bold rounded-lg"
                  >
                    Lưu
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
