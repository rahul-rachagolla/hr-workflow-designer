import React, { useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { StartNodeData } from '../../types/workflow';
import { KeyValueEditor } from './KeyValueEditor';
import { useWorkflowStore } from '../../store/workflowStore';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  metadata_array: z.array(z.object({
    key: z.string().min(1, 'Key is required'),
    value: z.string()
  }))
});

type FormValues = z.infer<typeof schema>;

export const StartNodeForm: React.FC<{ nodeId: string; data: StartNodeData }> = ({ nodeId, data }) => {
  const updateNodeData = useWorkflowStore(state => state.updateNodeData);

  const defaultValues: FormValues = {
    title: data.title || '',
    metadata_array: Object.entries(data.metadata || {}).map(([key, value]) => ({ key, value }))
  };

  const methods = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onBlur'
  });

  const { register, watch, formState: { errors } } = methods;

  useEffect(() => {
    const subscription = watch((value) => {
      const metadata: Record<string, string> = {};
      value.metadata_array?.forEach(item => {
        if (item?.key) { metadata[item.key] = item.value || ''; }
      });
      updateNodeData(nodeId, { title: value.title || '', metadata });
    });
    return () => subscription.unsubscribe();
  }, [watch, nodeId, updateNodeData]);

  return (
    <FormProvider {...methods}>
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label className="config-label">Title</label>
          <input
            {...register('title')}
            className="config-input"
            placeholder="e.g., Application Received"
          />
          {errors.title && <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errors.title.message}</p>}
        </div>

        <div className="pt-3" style={{ borderTop: '1px solid #e2e8f0' }}>
          <KeyValueEditor name="metadata" label="Context Metadata (Output)" />
        </div>
      </form>
    </FormProvider>
  );
};
