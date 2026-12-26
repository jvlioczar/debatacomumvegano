/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { useEffect, useRef, useState } from 'react';
import { CloseIcon, ExternalLinkIcon, KeyIcon } from './Icons';

interface ApiKeyModalProps {
  open: boolean;
  hasKey: boolean;
  onClose: () => void;
  onOpenKeyPicker: () => Promise<boolean>;
}

export function ApiKeyModal({
  open,
  hasKey,
  onClose,
  onOpenKeyPicker,
}: ApiKeyModalProps) {
  const backdropPointerDownRef = useRef(false);
  const [standaloneHint, setStandaloneHint] = useState(false);

  useEffect(() => {
    if (!open) {
      setStandaloneHint(false);
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleOpenPickerClick = async () => {
    const opened = await onOpenKeyPicker();
    if (!opened) {
      setStandaloneHint(true);
    }
  };

  return (
    <div
      className="key-modal-backdrop"
      role="presentation"
      onPointerDown={(e) => {
        backdropPointerDownRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (backdropPointerDownRef.current && e.target === e.currentTarget) {
          onClose();
        }
        backdropPointerDownRef.current = false;
      }}
    >
      <div
        className="stone-card key-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hotseat-key-modal-title"
      >
        <div className="key-modal-header">
          <div className="key-modal-title-group">
            <span className={hasKey ? 'key-status-label is-connected' : 'key-status-label is-missing'}>
              {hasKey ? 'Chave API conectada' : 'Nenhuma chave API adicionada'}
            </span>
            <h2 id="hotseat-key-modal-title" className="key-modal-title">
              {hasKey ? 'Chave da API Gemini' : 'Conecte sua chave da API Gemini'}
            </h2>
          </div>
          <button
            type="button"
            className="key-modal-close"
            onClick={onClose}
            aria-label="Fechar janela de chave API"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="key-modal-body">
          <p className="key-modal-copy">
            Use uma <strong>chave da API Gemini</strong> de um projeto Google Cloud com{' '}
            <strong>faturamento ativo</strong> e acesso ao <strong>Gemini Live</strong> (debate
            ao vivo por voz) e ao <strong>juiz de IA</strong> (avaliação ao vivo e veredito).
          </p>
          <p className="key-modal-hint">
            Chaves do plano gratuito sem faturamento ou sem acesso ao Gemini Live não conseguirão
            iniciar uma rodada.
          </p>

          {standaloneHint ? (
            <div className="key-modal-fallback" role="status">
              <span>
                O seletor integrado abre dentro do AI Studio. Fora dele, defina{' '}
                <code className="key-modal-code">GEMINI_API_KEY</code> em{' '}
                <strong>Configurações &rarr; Secrets</strong> ou crie uma chave no{' '}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="key-modal-inline-link"
                >
                  AI Studio
                  <ExternalLinkIcon width={13} height={13} />
                </a>
                .
              </span>
            </div>
          ) : null}
        </div>

        <div className="key-modal-footer">
          <button
            type="button"
            className="primary-btn"
            onClick={() => void handleOpenPickerClick()}
          >
            <KeyIcon />
            <span>{hasKey ? 'Trocar chave API' : 'Selecionar chave API'}</span>
          </button>

          <button type="button" className="card-secondary-btn key-modal-done-btn" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
