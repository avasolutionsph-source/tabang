import { Link } from 'react-router-dom';
import LegalPage, { H, P, UL, A, AVA_URL } from '../components/LegalPage';

const Terms = () => (
  <LegalPage title="Mga Tuntunin ng Paggamit" docTitle="Tuntunin">
    <P>
      Sa paggamit ng Tabang, sumasang-ayon ka sa mga tuntuning ito. Simple lang ang mga ito: gabay ang Tabang, libre, at hindi
      ito ang gobyerno.
    </P>

    <H>1. Hindi ito opisyal na app ng gobyerno</H>
    <P>
      Ang Tabang ay gawa ng AVA Solutions PH, isang pribadong grupo. Hindi ito pag-aari, ginawa, o inendorso ng City Government
      of Naga, ng Provincial Government of Camarines Sur, ng alinmang ahensya ng gobyerno, o ng anumang pulitiko, partido o
      party-list. Ginagamit lang ang pangalan ng mga ahensya at programa para sabihin kung saan ka puwedeng lumapit. Hindi kami
      gumagamit ng kanilang logo o selyo.
    </P>

    <H>2. Gabay lang ang resulta, hindi aplikasyon o garantiya</H>
    <UL>
      <li>Ang resulta ay batay sa mga sagot mo at sa pampublikong patakaran ng mga programa na alam namin.</li>
      <li>Hindi ka nito ini-enroll at hindi nito ginagarantiya na maaaprubahan ka. Ang opisina ng ahensya ang magpapasya.</li>
      <li>Maaaring magbago ang patakaran, halaga, requirements at schedule ng mga programa nang hindi namin agad nalalaman. Tingnan
        palagi ang opisyal na pinagkunan na nakalista sa bawat benepisyo bago pumunta o gumastos.</li>
      <li>Hindi ito payong legal, medikal o pinansyal.</li>
    </UL>

    <H>3. Libre ito. Mag-ingat sa scam.</H>
    <P>
      Walang bayad ang Tabang at hindi kami humihingi ng pera, PIN, OTP, password o ID para &quot;mapabilis&quot; ang benepisyo mo.
      Wala ring ahente ang Tabang. Kapag may nagpakilalang taga-Tabang at humingi ng bayad o personal na impormasyon, huwag
      maniwala at i-report sa amin.
    </P>

    <H>4. Tamang paggamit</H>
    <P>Huwag gamitin ang Tabang para:</P>
    <UL>
      <li>magpanggap na opisyal ng gobyerno o ng Tabang, o para manloko ng iba;</li>
      <li>sirain, pabagalin, o i-hack ang site o ang mga sistema nito;</li>
      <li>kopyahin at ipalabas ito bilang sarili mong gawa, o bilang materyales pampulitika.</li>
    </UL>
    <P>
      Puwede mong i-share nang malaya ang link at ang sarili mong resulta.
    </P>

    <H>5. Pag-aari</H>
    <P>
      Ang code, disenyo, pangalan at logo ng Tabang ay pag-aari ng AVA Solutions PH. Ang impormasyon tungkol sa mga programa ng
      gobyerno ay pampublikong impormasyon na mula sa mga opisyal na pinagkunan na nakalista sa app.
    </P>

    <H>6. Hangganan ng pananagutan</H>
    <P>
      Ibinibigay ang Tabang &quot;as is&quot;. Sinisikap naming maging tama at napapanahon ang impormasyon, pero hangga&apos;t pinapayagan ng
      batas, hindi mananagot ang AVA Solutions PH sa anumang pagkawala o gastos na dulot ng pag-asa sa resulta nang hindi muna
      kinukumpirma sa opisyal na opisina. Walang nakasulat dito na nag-aalis ng karapatan mo bilang consumer sa ilalim ng batas
      ng Pilipinas.
    </P>

    <H>7. Privacy</H>
    <P>
      Nasa device mo lang ang mga sagot mo. Basahin ang{' '}
      <Link to="/privacy" className="text-primary-600 underline underline-offset-2">Patakaran sa Privacy</Link> para sa buong detalye.
    </P>

    <H>8. Pagbabago at batas na sinusunod</H>
    <P>
      Maaari naming baguhin ang app o ang mga tuntuning ito anumang oras. Ang petsa sa itaas ang magsasabi ng huling bersyon.
      Ang mga tuntuning ito ay sakop ng batas ng Republika ng Pilipinas.
    </P>

    <H>9. Makipag-ugnayan</H>
    <P>
      May mali kang nakita sa impormasyon, o may tanong ka? I-message kami sa{' '}
      <A href={AVA_URL}>Facebook page ng AVA Solutions PH</A>.
    </P>
  </LegalPage>
);

export default Terms;
