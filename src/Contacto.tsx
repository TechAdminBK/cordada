import { useId, useState, type FormEvent } from 'react';
import { AVISO } from './aviso';
import { enviarContacto, validarContacto, type ContactoErrores, type ContactoInput } from './lib/contacto';

// Formulario de contacto de la sección final. No existe en el diseño (que solo traía un botón con
// destino de relleno): toma su forma del recuadro del hero (borde tinta, sombra dura, etiquetas en
// mono) para leerse como parte de la misma página. El brief es el mismo estado que el del hero.

type Estado = 'quieto' | 'enviando' | 'enviado' | 'error';

type Props = {
  cfg: { url: string; anonKey: string };
  brief: string;
  onBrief: (texto: string) => void;
  /** Para tests: reemplaza fetch. */
  fetchImpl?: typeof fetch;
};

export function Contacto({ cfg, brief, onBrief, fetchImpl }: Props) {
  const id = useId();
  const [campos, setCampos] = useState({ nombre: '', email: '', empresa: '' });
  const [habeas, setHabeas] = useState(false);
  const [errores, setErrores] = useState<ContactoErrores>({});
  const [estado, setEstado] = useState<Estado>('quieto');

  const entrada = (): ContactoInput => ({ ...campos, brief, habeas, avisoVersion: AVISO.version });

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (estado === 'enviando') return;
    const errs = validarContacto(entrada());
    setErrores(errs);
    if (Object.keys(errs).length > 0) return;
    setEstado('enviando');
    const r = await enviarContacto(entrada(), cfg, fetchImpl);
    setEstado(r.ok ? 'enviado' : 'error');
  }

  if (estado === 'enviado') {
    return (
      <div className="cd-contacto cd-contacto--enviado" role="status">
        <p className="cd-contacto__sello">Recibido</p>
        <p className="cd-contacto__gracias">Gracias. Te vamos a escribir al email que nos dejaste.</p>
      </div>
    );
  }

  const campo = (clave: 'nombre' | 'email' | 'empresa', etiqueta: string, extra: Record<string, string>) => (
    <div className="cd-contacto__campo">
      <label htmlFor={`${id}-${clave}`}>{etiqueta}</label>
      <input
        id={`${id}-${clave}`}
        value={campos[clave]}
        onChange={(e) => setCampos((c) => ({ ...c, [clave]: e.target.value }))}
        aria-invalid={errores[clave] ? true : undefined}
        aria-describedby={errores[clave] ? `${id}-${clave}-err` : undefined}
        {...extra}
      />
      {errores[clave] && <p id={`${id}-${clave}-err`} className="cd-contacto__error" role="alert">{errores[clave]}</p>}
    </div>
  );

  // Obligatoriedad: la anuncia aria-required. Son obligatorios nombre, email y el consentimiento
  // (lib/contacto.ts); si esa lista cambia, cambia acá también. La casilla lleva además required
  // nativo porque Chromium ignora aria-required en un checkbox nativo (medido en producción con
  // Accessibility.getFullAXTree). Como el form es noValidate, ese required no bloquea el envío: los
  // mensajes siguen saliendo de validarContacto. Los campos de texto no lo necesitan.
  return (
    <form className="cd-contacto" onSubmit={enviar} noValidate>
      {campo('nombre', 'Nombre', { autoComplete: 'name', placeholder: 'Tu nombre', 'aria-required': 'true' })}
      {campo('email', 'Email corporativo', { type: 'email', autoComplete: 'email', placeholder: 'nombre@empresa.com', 'aria-required': 'true' })}
      {campo('empresa', 'Empresa', { autoComplete: 'organization', placeholder: 'Nombre de la empresa' })}
      <div className="cd-contacto__campo">
        <label htmlFor={`${id}-brief`}>Qué cuenta como terminado</label>
        <textarea
          id={`${id}-brief`}
          rows={4}
          value={brief}
          onChange={(e) => onBrief(e.target.value)}
          placeholder="Pegá el brief, el PR o la spec."
          aria-invalid={errores.brief ? true : undefined}
          aria-describedby={errores.brief ? `${id}-brief-err` : undefined}
        />
        {errores.brief && <p id={`${id}-brief-err`} className="cd-contacto__error" role="alert">{errores.brief}</p>}
      </div>
      {/* La etiqueta envuelve el enlace «Leer el aviso», así que el nombre que el navegador deriva
          de ella lo incluía (y en producción salía «on»). aria-labelledby fija el nombre a la frase
          del consentimiento sola; el label se queda para que tocar el texto marque la casilla. */}
      <label className="cd-contacto__habeas">
        <input
          type="checkbox"
          aria-labelledby={`${id}-habeas-txt`}
          aria-required="true"
          required
          checked={habeas}
          onChange={(e) => setHabeas(e.target.checked)}
          aria-invalid={errores.habeas ? true : undefined}
          aria-describedby={errores.habeas ? `${id}-habeas-err` : undefined}
        />
        <span>
          <span id={`${id}-habeas-txt`}>Autorizo el tratamiento de mis datos según el aviso de privacidad vigente.</span> <a href="/privacidad" target="_blank" rel="noopener">Leer el aviso</a>
        </span>
      </label>
      {errores.habeas && <p id={`${id}-habeas-err`} className="cd-contacto__error" role="alert">{errores.habeas}</p>}
      {estado === 'error' && <p className="cd-contacto__error" role="alert">No pudimos enviarlo. Probá de nuevo en un momento.</p>}
      <button type="submit" className="cd-btn cd-contacto__enviar" disabled={estado === 'enviando'}>
        {estado === 'enviando' ? 'Enviando…' : 'Empezar un proyecto'} <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
