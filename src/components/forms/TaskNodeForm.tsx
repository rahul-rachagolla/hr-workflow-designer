import React, { useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { TaskNodeData } from '../../types/workflow';
import { KeyValueEditor } from './KeyValueEditor';
import { useWorkflowStore } from '../../store/workflowStore';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string(),
  assignee: z.string(),
  dueDate: z.string(),
  customFields_array: z.array(z.object({
    key: z.string().min(1, 'Key is required'),
    value: z.string()
  }))
});

type FormValues = z.infer<typeof schema>;

export const TaskNodeForm: React.FC<{ nodeId: string; data: TaskNodeData }> = ({ nodeId, data }) => {
  const updateNodeData = useWorkflowStore(state => state.updateNodeData);

  const defaultValues: FormValues = {
    title: data.title || '',
    description: data.description || '',
    assignee: data.assignee || '',
    dueDate: data.dueDate || '',
    customFields_array: Object.entries(data.customFields || {}).map(([key, value]) => ({ key, value }))
  };

  const methods = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onBlur'
  });

  const { register, watch, formState: { errors } } = methods;

  useEffect(() => {
    const subscription = watch((value) => {
      const customFields: Record<string, string> = {};
      value.customFields_array?.forEach(item => {
        if (item?.key) { customFields[item.key] = item.value || ''; }
      });
      updateNodeData(nodeId, {
        title: value.title || '',
        description: value.description || '',
        assignee: value.assignee || '',
        dueDate: value.dueDate || '',
        customFields
      });
    });
    return () => subscription.unsubscribe();
  }, [watch, nodeId, updateNodeData]);

  return (
    <FormProvider {...methods}>
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label className="config-label">Task Title</label>
          <input
            {...register('title')}
            className="config-input"
            placeholder="e.g., Review Application"
          />
          {errors.title && <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errors.title.message}</p>}
        </div>

        <div>
          <label className="config-label">Description</label>
          <textarea
            {...register('description')}
            rows={2}
            className="config-input"
            style={{ resize: 'none' }}
            placeholder="Brief description of this task..."
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="config-label">Assignee</label>
            <input
              {...register('assignee')}
              className="config-input"
              placeholder="e.g., HR Team"
            />
          </div>
          <div>
            <label className="config-label">Due Date</label>
            <input
              type="date"
              {...register('dueDate')}
              className="config-input"
            />
          </div>
        </div>

        <div className="pt-3" style={{ borderTop: '1px solid #e2e8f0' }}>
          <KeyValueEditor name="customFields" label="Custom Fields" />
        </div>
      </form>
    </FormProvider>
  );
};
