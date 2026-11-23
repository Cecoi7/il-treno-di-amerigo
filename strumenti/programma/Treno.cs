// Il Treno di Amerigo: il programma per Windows.
// Dentro l'.exe c'è tutto il gioco (una risorsa "gioco.zip"). Al primo avvio lo estrae in
// %LOCALAPPDATA%\IlTrenoDiAmerigo e lo apre in una finestra sua (Edge in modalità app: niente barre
// del browser, a schermo pieno), con un profilo tutto suo così i salvataggi restano tra una partita e l'altra.
using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("Il Treno di Amerigo")]
[assembly: AssemblyProduct("Il Treno di Amerigo")]
[assembly: AssemblyDescription("Liberamente ispirato a «Il treno dei bambini» di Viola Ardone")]
[assembly: AssemblyCompany("Edoardo Masciantonio, Dieng Penda, Andrea Fallucchi, Manuel Aliberti")]
[assembly: AssemblyVersion("1.0.0.0")]

static class Programma
{
    const string VERSIONE = "__VERSIONE__";

    [STAThread]
    static void Main()
    {
        try
        {
            string casa = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "IlTrenoDiAmerigo");
            string gioco = Path.Combine(casa, "gioco-" + VERSIONE);
            if (!File.Exists(Path.Combine(gioco, "index.html")))
            {
                Directory.CreateDirectory(casa);
                if (Directory.Exists(gioco)) Directory.Delete(gioco, true);
                string zip = Path.Combine(casa, "gioco.zip");
                using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream("gioco.zip"))
                using (FileStream f = File.Create(zip)) s.CopyTo(f);
                ZipFile.ExtractToDirectory(zip, gioco);
                File.Delete(zip);
                // le versioni vecchie del gioco non servono più
                foreach (string d in Directory.GetDirectories(casa, "gioco-*"))
                    if (!d.Equals(gioco, StringComparison.OrdinalIgnoreCase)) { try { Directory.Delete(d, true); } catch { } }
            }
            string pagina = new Uri(Path.Combine(gioco, "index.html")).AbsoluteUri;
            string edge = TrovaEdge();
            if (edge == null) { Process.Start(pagina); return; }
            string profilo = Path.Combine(casa, "profilo");
            string argomenti = "--app=\"" + pagina + "\" --user-data-dir=\"" + profilo + "\""
                + " --no-first-run --no-default-browser-check --start-maximized"
                + " --autoplay-policy=no-user-gesture-required --allow-file-access-from-files"
                + " --disable-features=Translate,msEdgeTranslate,msEdgeSidebarV2";
            ProcessStartInfo psi = new ProcessStartInfo(edge, argomenti);
            psi.UseShellExecute = false;
            Process.Start(psi);
        }
        catch (Exception e)
        {
            MessageBox.Show("Il gioco non è partito:\n\n" + e.Message, "Il Treno di Amerigo", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    static string TrovaEdge()
    {
        string[] basi = {
            Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),
            Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)
        };
        foreach (string b in basi)
        {
            if (string.IsNullOrEmpty(b)) continue;
            string p = Path.Combine(b, @"Microsoft\Edge\Application\msedge.exe");
            if (File.Exists(p)) return p;
        }
        return null;
    }
}
