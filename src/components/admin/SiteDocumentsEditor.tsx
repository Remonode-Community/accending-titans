'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

import type {
  AboutDocument,
  DocumentCard,
  DocumentSection,
  FaqCategory,
  FaqDocument,
  LegalDocument,
  SiteDocuments,
} from '@/types/platform-settings.types';

/**
 * Editor for the public information pages: About Us, FAQ, Terms of Service
 * and the Privacy Policy.
 *
 * Each page keeps its existing design; only the copy lives here. Card lists
 * (the about-page values, benefits and mission tiles) keep their icons by
 * position, so adding a card past the last preset still renders — with a
 * neutral icon.
 *
 * `value` is the whole document block and every change hands back a new
 * object, so the settings page can save the active page in one request.
 */

const INPUT_CLASS =
  'w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition focus:border-[#C9A84C] focus:ring-4 focus:ring-[#C9A84C]/10';

const TABS: Array<{ id: keyof SiteDocuments; label: string }> = [
  { id: 'about', label: 'About Us' },
  { id: 'faq', label: 'FAQ' },
  { id: 'terms', label: 'Terms of Service' },
  { id: 'privacy', label: 'Privacy Policy' },
];

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  rows?: number;
}

function Field({ label, value, onChange, placeholder, hint, rows }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-semibold text-gray-700">{label}</label>
      {rows ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          rows={rows}
          className={INPUT_CLASS}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={INPUT_CLASS}
        />
      )}
      {hint && <p className="text-xs leading-relaxed text-gray-500">{hint}</p>}
    </div>
  );
}

function Group({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-xl border border-gray-100 bg-gray-50 p-4">
      <div>
        <h3 className="text-sm font-bold text-gray-800">{title}</h3>
        {description && <p className="mt-1 text-xs leading-relaxed text-gray-500">{description}</p>}
      </div>
      {children}
    </section>
  );
}

interface CardListProps {
  items: DocumentCard[];
  onChange: (items: DocumentCard[]) => void;
  addLabel: string;
  max?: number;
}

function CardList({ items, onChange, addLabel, max = 24 }: CardListProps) {
  const update = (index: number, patch: Partial<DocumentCard>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={index} className="space-y-2 rounded-lg border border-gray-200 bg-white p-3">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={item.title}
              onChange={(event) => update(index, { title: event.target.value })}
              placeholder="Title"
              className={`${INPUT_CLASS} font-semibold`}
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== index))}
              title="Remove"
              className="shrink-0 rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50"
            >
              <Trash2 size={14} />
            </button>
          </div>
          <textarea
            value={item.body}
            onChange={(event) => update(index, { body: event.target.value })}
            placeholder="Description"
            rows={2}
            className={INPUT_CLASS}
          />
        </div>
      ))}

      {items.length < max && (
        <button
          type="button"
          onClick={() => onChange([...items, { title: '', body: '' }])}
          className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-3 py-1.5 text-xs font-bold text-gray-600 transition hover:border-[#C9A84C] hover:text-[#9A7620]"
        >
          <Plus size={13} /> {addLabel}
        </button>
      )}
    </div>
  );
}

function AboutEditor({ value, onChange }: { value: AboutDocument; onChange: (value: AboutDocument) => void }) {
  const patch = (next: Partial<AboutDocument>) => onChange({ ...value, ...next });

  return (
    <div className="space-y-5">
      <Group title="Hero" description="The first thing a visitor reads.">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Headline" value={value.title} onChange={(title) => patch({ title })} />
          <Field label="Headline accent" value={value.title_accent} onChange={(title_accent) => patch({ title_accent })} />
        </div>
        <Field label="Intro" value={value.intro} onChange={(intro) => patch({ intro })} rows={3} />
      </Group>

      <Group title="Core values">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Heading" value={value.values_heading} onChange={(values_heading) => patch({ values_heading })} />
          <Field label="Subheading" value={value.values_subheading} onChange={(values_subheading) => patch({ values_subheading })} />
        </div>
        <CardList items={value.values} onChange={(values) => patch({ values })} addLabel="Add value" max={8} />
      </Group>

      <Group title="Our story" description="Separate paragraphs with a blank line.">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Heading" value={value.story_heading} onChange={(story_heading) => patch({ story_heading })} />
          <Field label="Heading accent" value={value.story_heading_accent} onChange={(story_heading_accent) => patch({ story_heading_accent })} />
        </div>
        <Field label="Story" value={value.story_body} onChange={(story_body) => patch({ story_body })} rows={10} />
      </Group>

      <Group title="Why choose us">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Heading" value={value.why_heading} onChange={(why_heading) => patch({ why_heading })} />
          <Field label="Subheading" value={value.why_subheading} onChange={(why_subheading) => patch({ why_subheading })} />
        </div>
        <CardList items={value.why_items} onChange={(why_items) => patch({ why_items })} addLabel="Add reason" max={16} />
      </Group>

      <Group title="Mission & impact">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Heading" value={value.mission_heading} onChange={(mission_heading) => patch({ mission_heading })} />
          <Field label="Heading accent" value={value.mission_heading_accent} onChange={(mission_heading_accent) => patch({ mission_heading_accent })} />
        </div>
        <Field label="Subheading" value={value.mission_subheading} onChange={(mission_subheading) => patch({ mission_subheading })} />
        <CardList items={value.mission_items} onChange={(mission_items) => patch({ mission_items })} addLabel="Add focus area" max={12} />
      </Group>
    </div>
  );
}

function FaqEditor({ value, onChange }: { value: FaqDocument; onChange: (value: FaqDocument) => void }) {
  const patch = (next: Partial<FaqDocument>) => onChange({ ...value, ...next });

  const updateCategory = (index: number, next: FaqCategory) => {
    patch({ categories: value.categories.map((category, i) => (i === index ? next : category)) });
  };

  return (
    <div className="space-y-5">
      <Group title="Hero">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Field label="Eyebrow" value={value.eyebrow} onChange={(eyebrow) => patch({ eyebrow })} />
          <Field label="Headline" value={value.title} onChange={(title) => patch({ title })} />
          <Field label="Headline accent" value={value.title_accent} onChange={(title_accent) => patch({ title_accent })} />
        </div>
        <Field label="Intro" value={value.intro} onChange={(intro) => patch({ intro })} rows={3} />
      </Group>

      <Group title="Questions" description="Categories appear in this order; the search box filters them live.">
        <div className="space-y-4">
          {value.categories.map((category, categoryIndex) => (
            <div key={categoryIndex} className="space-y-3 rounded-lg border border-gray-200 bg-white p-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={category.title}
                  onChange={(event) => updateCategory(categoryIndex, { ...category, title: event.target.value })}
                  placeholder="Category name"
                  className={`${INPUT_CLASS} font-semibold`}
                />
                <button
                  type="button"
                  onClick={() => patch({ categories: value.categories.filter((_, i) => i !== categoryIndex) })}
                  title="Remove category"
                  className="shrink-0 rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {category.questions.map((item, questionIndex) => (
                <div key={questionIndex} className="space-y-2 rounded-lg bg-gray-50 p-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item.question}
                      onChange={(event) =>
                        updateCategory(categoryIndex, {
                          ...category,
                          questions: category.questions.map((q, i) =>
                            i === questionIndex ? { ...q, question: event.target.value } : q
                          ),
                        })
                      }
                      placeholder="Question"
                      className={INPUT_CLASS}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateCategory(categoryIndex, {
                          ...category,
                          questions: category.questions.filter((_, i) => i !== questionIndex),
                        })
                      }
                      title="Remove question"
                      className="shrink-0 rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <textarea
                    value={item.answer}
                    onChange={(event) =>
                      updateCategory(categoryIndex, {
                        ...category,
                        questions: category.questions.map((q, i) =>
                          i === questionIndex ? { ...q, answer: event.target.value } : q
                        ),
                      })
                    }
                    placeholder="Answer"
                    rows={2}
                    className={INPUT_CLASS}
                  />
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  updateCategory(categoryIndex, {
                    ...category,
                    questions: [...category.questions, { question: '', answer: '' }],
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-3 py-1.5 text-xs font-bold text-gray-600 transition hover:border-[#C9A84C] hover:text-[#9A7620]"
              >
                <Plus size={13} /> Add question
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => patch({ categories: [...value.categories, { title: '', questions: [] }] })}
          className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-3 py-1.5 text-xs font-bold text-gray-600 transition hover:border-[#C9A84C] hover:text-[#9A7620]"
        >
          <Plus size={13} /> Add category
        </button>
      </Group>

      <Group title="Closing call to action">
        <Field label="Heading" value={value.cta_heading} onChange={(cta_heading) => patch({ cta_heading })} />
        <Field label="Body" value={value.cta_body} onChange={(cta_body) => patch({ cta_body })} rows={2} />
      </Group>
    </div>
  );
}

function SectionList({
  sections,
  onChange,
}: {
  sections: DocumentSection[];
  onChange: (sections: DocumentSection[]) => void;
}) {
  const update = (index: number, patch: Partial<DocumentSection>) => {
    onChange(sections.map((section, i) => (i === index ? { ...section, ...patch } : section)));
  };

  return (
    <div className="space-y-3">
      {sections.map((section, index) => (
        <div key={index} className="space-y-2 rounded-lg border border-gray-200 bg-white p-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#C9A84C]/10 text-xs font-bold text-[#9A7620]">
              {index + 1}
            </span>
            <input
              type="text"
              value={section.title}
              onChange={(event) => update(index, { title: event.target.value })}
              placeholder="Section title"
              className={`${INPUT_CLASS} font-semibold`}
            />
            <button
              type="button"
              onClick={() => onChange(sections.filter((_, i) => i !== index))}
              title="Remove section"
              className="shrink-0 rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50"
            >
              <Trash2 size={14} />
            </button>
          </div>

          <textarea
            value={section.body}
            onChange={(event) => update(index, { body: event.target.value })}
            placeholder="Paragraphs — separate with a blank line"
            rows={4}
            className={INPUT_CLASS}
          />

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-gray-600">Bullets (one per line)</label>
            <textarea
              value={section.bullets.join('\n')}
              onChange={(event) => update(index, { bullets: event.target.value.split('\n') })}
              placeholder="One bullet per line"
              rows={3}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...sections, { title: '', body: '', bullets: [] }])}
        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-3 py-1.5 text-xs font-bold text-gray-600 transition hover:border-[#C9A84C] hover:text-[#9A7620]"
      >
        <Plus size={13} /> Add section
      </button>
    </div>
  );
}

function LegalEditor({ value, onChange }: { value: LegalDocument; onChange: (value: LegalDocument) => void }) {
  const patch = (next: Partial<LegalDocument>) => onChange({ ...value, ...next });

  return (
    <div className="space-y-5">
      <Group title="Hero">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Field label="Headline" value={value.title} onChange={(title) => patch({ title })} />
          <Field label="Headline accent" value={value.title_accent} onChange={(title_accent) => patch({ title_accent })} />
          <Field label="Last updated" value={value.last_updated} onChange={(last_updated) => patch({ last_updated })} />
        </div>
        <Field label="Intro" value={value.intro} onChange={(intro) => patch({ intro })} rows={3} />
      </Group>

      <Group title="Sections" description="Sections are numbered automatically. Leave a bullet list empty to hide it.">
        <SectionList sections={value.sections} onChange={(sections) => patch({ sections })} />
      </Group>

      <Group title="Closing call to action">
        <Field label="Heading" value={value.cta_heading} onChange={(cta_heading) => patch({ cta_heading })} />
        <Field label="Body" value={value.cta_body} onChange={(cta_body) => patch({ cta_body })} rows={2} />
      </Group>
    </div>
  );
}

export default function SiteDocumentsEditor({
  value,
  onChange,
}: {
  value: SiteDocuments;
  onChange: (value: SiteDocuments) => void;
}) {
  const [activeTab, setActiveTab] = useState<keyof SiteDocuments>('about');
  const patch = (next: Partial<SiteDocuments>) => onChange({ ...value, ...next });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              activeTab === tab.id
                ? 'bg-[#C9A84C] text-white shadow-sm shadow-[#C9A84C]/30'
                : 'border border-gray-200 bg-white text-gray-600 hover:border-[#C9A84C]/40 hover:text-[#9A7620]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'about' && <AboutEditor value={value.about} onChange={(about) => patch({ about })} />}
      {activeTab === 'faq' && <FaqEditor value={value.faq} onChange={(faq) => patch({ faq })} />}
      {activeTab === 'terms' && <LegalEditor value={value.terms} onChange={(terms) => patch({ terms })} />}
      {activeTab === 'privacy' && <LegalEditor value={value.privacy} onChange={(privacy) => patch({ privacy })} />}
    </div>
  );
}
