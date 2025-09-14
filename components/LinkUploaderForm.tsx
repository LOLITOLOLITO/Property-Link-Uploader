
import React, { useState, useCallback } from 'react';
import { APPS_SCRIPT_URL } from '../constants';
import { submitLinks } from '../services/googleSheetService';
import { SubmissionStatus } from '../types';
import { StatusMessage } from './StatusMessage';

const Spinner: React.FC = () => (
  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

export const LinkUploaderForm: React.FC = () => {
  const [links, setLinks] = useState('');
  const [status, setStatus] = useState<SubmissionStatus>(SubmissionStatus.IDLE);
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = useCallback(async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (links.trim() === '') {
      setStatus(SubmissionStatus.ERROR);
      setStatusMessage('El campo de enlaces no puede estar vacío.');
      return;
    }
    
    // Check if placeholder URL is still being used
    if (APPS_SCRIPT_URL.includes('TU_WEBAPP_ID')) {
      setStatus(SubmissionStatus.ERROR);
      setStatusMessage('Error de configuración: Por favor, actualiza la URL del script en el archivo constants.ts.');
      return;
    }

    setStatus(SubmissionStatus.LOADING);
    setStatusMessage('');

    try {
      await submitLinks(APPS_SCRIPT_URL, links);
      setStatus(SubmissionStatus.SUCCESS);
      setStatusMessage('¡Enlaces enviados correctamente! ✅');
      setLinks('');
    } catch (error) {
      console.error(error);
      setStatus(SubmissionStatus.ERROR);
      setStatusMessage('❌ Error al enviar. Por favor, revisa la consola o inténtalo de nuevo.');
    }
  }, [links]);

  const isLoading = status === SubmissionStatus.LOADING;

  return (
    <div className="bg-slate-800/50 border border-slate-700 p-6 md:p-8 rounded-lg shadow-2xl shadow-slate-950/50">
      <form onSubmit={handleSubmit}>
        <label htmlFor="links-textarea" className="block text-sm font-medium text-slate-300 mb-2">
          Enlaces de propiedades (uno por línea)
        </label>
        <textarea
          id="links-textarea"
          value={links}
          onChange={(e) => setLinks(e.target.value)}
          placeholder="Pega aquí los enlaces, uno por línea..."
          rows={12}
          disabled={isLoading}
          className="w-full bg-slate-900 border border-slate-600 rounded-md p-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="mt-6 w-full flex items-center justify-center bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-3 px-4 rounded-md transition-all duration-300 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
        >
          {isLoading ? <Spinner /> : null}
          {isLoading ? 'Enviando...' : 'Enviar Enlaces'}
        </button>
      </form>
      <StatusMessage status={status} message={statusMessage} />
    </div>
  );
};
