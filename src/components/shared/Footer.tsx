import { Link } from 'react-router';
import { Instagram, Linkedin, Twitter, Mail, Phone } from 'lucide-react';
import logoConectaTec from '../../assets/logoConectaTec.jpeg';

export function Footer() {
  return (
    <footer className="bg-[#0F172A] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center overflow-hidden">
                <img src={logoConectaTec} alt="ConectaTEC" className="w-7 h-7 object-contain" />
              </div>
              <span className="text-xl font-bold">
                Conecta<span className="text-[#F97316]">TEC</span>
              </span>
            </div>
            <p className="text-sm text-[#94A3B8] leading-relaxed mb-5">
              Conectamos estudiantes universitarios con tutores de su misma institución para resolver dudas urgentes en minutos.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="w-9 h-9 rounded-full bg-[#1E293B] flex items-center justify-center hover:bg-[#1B4EBF] transition-colors"><Instagram className="w-4 h-4 text-[#94A3B8]" /></a>
              <a href="#" className="w-9 h-9 rounded-full bg-[#1E293B] flex items-center justify-center hover:bg-[#1B4EBF] transition-colors"><Linkedin className="w-4 h-4 text-[#94A3B8]" /></a>
              <a href="#" className="w-9 h-9 rounded-full bg-[#1E293B] flex items-center justify-center hover:bg-[#1B4EBF] transition-colors"><Twitter className="w-4 h-4 text-[#94A3B8]" /></a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Para Estudiantes</h4>
            <ul className="space-y-3">
              {['Buscar tutor', 'Cómo funciona', 'Cursos disponibles', 'Preguntas frecuentes', 'Tutorías de emergencia'].map(item => (
                <li key={item}><Link to="/buscar" className="text-sm text-[#94A3B8] hover:text-white transition-colors">{item}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Para Tutores</h4>
            <ul className="space-y-3">
              {['Únete como tutor', 'Mi panel', 'Calcular ganancias', 'Consejos para tutores', 'Política de pagos'].map(item => (
                <li key={item}><Link to="/panel" className="text-sm text-[#94A3B8] hover:text-white transition-colors">{item}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Contacto</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-[#94A3B8]"><Mail className="w-4 h-4 text-[#1B4EBF] flex-shrink-0" />hola@conectatec.pe</li>
              <li className="flex items-center gap-2 text-sm text-[#94A3B8]"><Phone className="w-4 h-4 text-[#1B4EBF] flex-shrink-0" />+51 987 654 321</li>
            </ul>
            <div className="mt-6 p-4 bg-[#1E293B] rounded-xl">
              <p className="text-xs text-[#94A3B8] mb-3">¿Listo para empezar? Busca tu tutor ahora.</p>
              <Link to="/buscar" className="block w-full text-center text-sm font-semibold text-white bg-[#F97316] px-4 py-2 rounded-lg hover:bg-[#EA6C0A] transition-colors">Buscar Tutor</Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#1E293B] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[#475569]">© 2026 ConectaTEC. Todos los derechos reservados.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-sm text-[#475569] hover:text-white transition-colors">Términos de uso</a>
            <a href="#" className="text-sm text-[#475569] hover:text-white transition-colors">Privacidad</a>
            <a href="#" className="text-sm text-[#475569] hover:text-white transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
