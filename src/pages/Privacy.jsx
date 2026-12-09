import { useState } from 'react';
import { Link } from 'react-router-dom';
import LegalPage, { H, P, UL, A, AVA_URL } from '../components/LegalPage';
import { isOptedOut, setOptOut, browserSaysNo } from '../utils/track';

const OptOut = () => {
  const [off, setOff] = useState(isOptedOut);
  const dnt = browserSaysNo();
  const toggle = () => {
    setOptOut(!off);
    setOff(!off);
  };
  return (
    <div className="mt-4 bg-surface border border-line rounded-2xl p-4 flex items-center justify-between gap-4">
      <div>
        <p className="font-semibold text-sm">Isama ang pagbisita ko sa bilang</p>
        <p className="text-sm text-muted mt-0.5">
          {dnt
            ? 'Naka-Do Not Track o Global Privacy Control ang browser mo, kaya hindi ka na binibilang.'
            : off
              ? 'Naka-off. Hindi na mabibilang ang paggamit mo sa device na ito.'
              : 'Naka-on. I-off kung ayaw mong mabilang, kahit hindi ka kilala.'}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={!off && !dnt}
        aria-label="Isama ang pagbisita ko sa bilang"
        onClick={toggle}
        disabled={dnt}
        className={`relative shrink-0 w-12 h-7 rounded-full transition disabled:opacity-50 ${!off && !dnt ? 'bg-primary-500' : 'bg-gray-300'}`}
      >
        <span className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${!off && !dnt ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  );
};

const Privacy = () => (
  <LegalPage title="Patakaran sa Privacy" docTitle="Privacy">
    <P>
      Ang Tabang ay libreng gabay na gawa ng AVA Solutions PH para malaman ng mga taga-Naga City at Camarines Sur kung aling
      mga benepisyo ng gobyerno ang puwede sa kanila. Sinusunod namin ang Data Privacy Act of 2012 (Republic Act No. 10173)
      at ang mga patakaran ng National Privacy Commission (NPC). Narito nang simple kung ano ang nangyayari sa impormasyon mo.
    </P>

    <H>1. Ang mga sagot mo ay nananatili sa phone mo</H>
    <P>
      Lahat ng isinasagot mo sa check (edad, kita, pamilya, kalusugan, trabaho at iba pa) at ang resulta mo ay naka-save lang
      sa browser ng device mo (localStorage). Hindi ito ipinapadala sa amin o kaninuman, at wala kaming server na tumatanggap
      nito. Walang account, walang login, at hindi namin hinihingi ang pangalan, numero o address mo.
    </P>
    <P>
      Ang &quot;I-save bilang larawan&quot; at &quot;I-print / PDF&quot; ay ginagawa rin sa device mo. Ikaw ang magpapasya kung kanino mo
      ito ipapadala.
    </P>

    <H>2. Ang binibilang namin (walang pangalan)</H>
    <P>
      Para malaman kung ilan ang gumagamit at kung saan nila nakita ang Tabang, nagbibilang kami ng mga pangyayari. Bawat
      bilang ay naglalaman lang ng:
    </P>
    <UL>
      <li>uri ng pangyayari: bumisita, nagsimula ng check, natapos ang check, nag-save ng resulta, o nag-install ng app;</li>
      <li>petsa (araw lang, walang eksaktong oras na ipinapakita);</li>
      <li>uri ng device: phone, tablet o computer;</li>
      <li>kung una mong bisita o bumalik ka;</li>
      <li>tinatayang lungsod at bansa batay sa koneksyon (hula ng network, hindi GPS, at hindi eksakto);</li>
      <li>kung anong uri ng site ka nanggaling, gaya ng Facebook o Google (ang kategorya lang, hindi ang buong link);</li>
      <li>kapag natapos ang check: ilang programa ang tugma, naka-grupo (halimbawa &quot;4–6&quot;), hindi kung alin.</li>
    </UL>
    <P>
      Hindi namin itinatala ang IP address mo, ang mga sagot mo, cookie, device ID, o anumang makakapagturo kung sino ka.
      Wala kaming Google Analytics, Facebook Pixel o ibang third-party tracker at walang advertising. Dahil hindi ka makikilala
      mula sa bilang na ito, hindi ito personal information ayon sa RA 10173. Pero sinasabi pa rin namin ito para malinaw.
    </P>
    <P>
      Hindi ka binibilang kung naka-on ang &quot;Do Not Track&quot; o &quot;Global Privacy Control&quot; ng browser mo, o kung i-off mo ito dito:
    </P>
    <OptOut />

    <H>3. Ang naka-save sa device mo</H>
    <UL>
      <li>Mga sagot na hindi pa tapos at ang huling resulta, para maituloy mo mamaya.</li>
      <li>Isang simpleng tanda na nakabisita ka na (para mabilang na &quot;bumalik&quot;). Hindi ito ID at hindi ito ipinapadala.</li>
      <li>Ang pinili mo sa opt-out sa itaas.</li>
      <li>Mga file ng app para gumana kahit offline.</li>
    </UL>
    <P>
      Mabubura mo ang mga sagot at resulta anumang oras gamit ang &quot;Burahin ang mga sagot ko&quot; sa Home, o sa pag-clear ng
      site data ng browser.
    </P>

    <H>4. Bakit namin ito ginagawa</H>
    <P>
      Para malaman kung nakakatulong ang Tabang, aling paraan ng pag-abot sa tao ang epektibo, at kung saan dapat ayusin ang
      app. Hindi namin ibinebenta, pinauupahan o ipinapamigay ang bilang na ito. Puwede naming ibahagi ang kabuuang bilang
      (halimbawa &quot;1,000 ang gumamit ngayong buwan&quot;) dahil wala itong personal na impormasyon.
    </P>

    <H>5. Gaano katagal namin ito itinatago</H>
    <P>
      Ang bawat bilang ay binubura pagkalipas ng 400 araw. Pagkatapos noon, kabuuang bilang na lang bawat araw ang natitira.
    </P>

    <H>6. Saan naka-host ang app</H>
    <P>
      Ang Tabang ay naka-host sa Netlify, isang web hosting provider. Gaya ng ibang website, nakikita ng server ng hosting ang
      karaniwang teknikal na impormasyon (gaya ng IP address) para maipadala ang page at maprotektahan ito laban sa pang-aabuso.
      Hindi namin ito ginagamit para kilalanin ka. Ang mga server ay maaaring nasa labas ng Pilipinas. Tingnan ang{' '}
      <A href="https://www.netlify.com/privacy/">privacy policy ng Netlify</A>.
    </P>

    <H>7. Mga link papunta sa ibang site</H>
    <P>
      May mga link sa opisyal na website ng mga ahensya at sa Facebook page namin. Kapag binuksan mo ang mga iyon, ang sarili
      nilang patakaran sa privacy ang susundin.
    </P>

    <H>8. Seguridad</H>
    <P>
      Naka-HTTPS ang buong site, mahigpit ang security headers, at walang code na galing sa ibang website ang tumatakbo sa app.
      Dahil nasa device mo ang mga sagot, ingatan ang phone mo at gamitin ang &quot;Burahin&quot; kung hiniram lang ito.
    </P>

    <H>9. Ang mga karapatan mo</H>
    <P>
      Sa ilalim ng RA 10173, may karapatan kang malaman, ma-access, maitama, mabura, at tumutol sa pagproseso ng personal data
      mo, at magreklamo. Dahil wala kaming hawak na personal data tungkol sa iyo, ang device mo mismo ang may kontrol: mabubura
      mo ito at mao-off mo ang bilang. May tanong o reklamo? I-message kami sa{' '}
      <A href={AVA_URL}>Facebook page ng AVA Solutions PH</A>. Puwede ka ring lumapit sa National Privacy Commission sa{' '}
      <A href="https://privacy.gov.ph">privacy.gov.ph</A>.
    </P>

    <H>10. Mga bata</H>
    <P>
      Puwedeng gamitin ng kahit sino ang Tabang. Dahil hindi kami kumukuha ng personal na impormasyon, walang data ng bata na
      naitatala namin.
    </P>

    <H>11. Pagbabago sa patakarang ito</H>
    <P>
      Kapag binago namin ito, ia-update namin ang petsa sa itaas. Kung may malaking pagbabago sa kung ano ang binibilang, sasabihin
      namin ito sa Home page. Basahin din ang <Link to="/terms" className="text-primary-600 underline underline-offset-2">Mga Tuntunin ng Paggamit</Link>.
    </P>
  </LegalPage>
);

export default Privacy;
