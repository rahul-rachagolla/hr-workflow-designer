import React from 'react';
import { useFormContext, useFieldArray } from 'react-hook-form';
import { Plus, X } from 'lucide-react';

interface KeyValueEditorProps {
  name: string;
  label: string;
}

export const KeyValueEditor: React.FC<KeyValueEditorProps> = ({ name, label }) => {
  const { control, register } = useFormContext();

  const { fields, append, remove } = useFieldArray({
    control,
    name: `${name}_array`,
  });

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="config-label" style={{ marginBottom: 0 }}>{label}</label>
        <button
          type="button"
          onClick={() => append({ key: '', value: '' })}
          className="flex items-center space-x-1 text-xs font-medium transition-colors"
          style={{ color: '#6366f1' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#4f46e5')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#6366f1')}
        >
          <Plus className="w-3 h-3" />
          <span>Add Row</span>
        </button>
      </div>

      {fields.length === 0 && (
        <p className="text-xs italic" style={{ color: '#cbd5e1' }}>
          No {label.toLowerCase()} added yet.
        </p>
      )}

      {fields.length > 0 && (
        <div
          className="space-y-2 p-2 rounded-xl"
          style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}
        >
          <div className="grid grid-cols-[1fr_1fr_auto] gap-2 mb-1 px-1">
            <span className="text-[10px] uppercase font-bold tracking-wider" style={{ color: '#94a3b8' }}>Key</span>
            <span className="text-[10px] uppercase font-bold tracking-wider" style={{ color: '#94a3b8' }}>Value</span>
            <span className="w-5" />
          </div>
          {fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center">
              <input
                {...register(`${name}_array.${index}.key` as const)}
                placeholder="Key"
                className="config-input font-mono"
                style={{ padding: '5px 8px', fontSize: 12 }}
              />
              <input
                {...register(`${name}_array.${index}.value` as const)}
                placeholder="Value"
                className="config-input"
                style={{ padding: '5px 8px', fontSize: 12 }}
              />
              <button
                type="button"
                onClick={() => remove(index)}
                className="flex items-center justify-center w-6 h-6 rounded-lg transition-all"
                style={{ color: '#94a3b8' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#ef4444';
                  e.currentTarget.style.background = '#fef2f2';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#94a3b8';
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
