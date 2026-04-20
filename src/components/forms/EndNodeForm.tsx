import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { EndNodeData } from '../../types/workflow';
import { useWorkflowStore } from '../../store/workflowStore';

const schema = z.object({
  endMessage: z.string().min(1, 'Message is required'),
  summaryFlag: z.boolean()
});

type FormValues = z.infer<typeof schema>;

export const EndNodeForm: React.FC<{ nodeId: string; data: EndNodeData }> = ({ nodeId, data }) => {
  const updateNodeData = useWorkflowStore(state => state.updateNodeData);

  const defaultValues: FormValues = {
    endMessage: data.endMessage || '',
    summaryFlag: data.summaryFlag ?? false
  };

  const { register, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onBlur'
  });

  useEffect(() => {
    const subscription = watch((value) => {
      updateNodeData(nodeId, {
        endMessage: value.endMessage || '',
        summaryFlag: !!value.summaryFlag
      });
    });
    return () => subscription.unsubscribe();
  }, [watch, nodeId, updateNodeData]);

  return (
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
      <div>
        <label className="config-label">Completion Message</label>
        <textarea
          {...register('endMessage')}
          rows={3}
          className="config-input"
          style={{ resize: 'none' }}
          placeholder="Workflow finished successfully."
        />
        {errors.endMessage && (
          <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{errors.endMessage.message}</p>
        )}
      </div>

      <div
        className="flex items-center space-x-3 pt-3"
        style={{ borderTop: '1px solid #e2e8f0' }}
      >
        <input
          type="checkbox"
          id="summaryFlag"
          {...register('summaryFlag')}
          className="w-4 h-4 rounded"
          style={{ accentColor: '#6366f1', cursor: 'pointer' }}
        />
        <label
          htmlFor="summaryFlag"
          className="text-sm select-none cursor-pointer"
          style={{ color: '#475569' }}
        >
          Generate End-of-Workflow Summary Report
        </label>
      </div>
    </form>
  );
};
