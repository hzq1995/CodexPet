// SPDX-License-Identifier: MIT
using System;
using System.IO;
using System.IO.Compression;
using System.Diagnostics;
using System.Threading;
using System.Reflection;
using System.Windows.Forms;
[assembly: AssemblyTitle("Codex Pet")]
[assembly: AssemblyDescription("Independent desktop companion for Codex")]
[assembly: AssemblyProduct("Codex Pet")]
[assembly: AssemblyVersion("2.0.0.0")]
class Launcher {
  const string Version="BUILD_ID";
  const string Binary="CodexPetHost.exe";
  [STAThread] static int Main(){
    try {
      string root=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"CodexPet","bin");
      Directory.CreateDirectory(root);
      string dest=Path.Combine(root,Version);
      using(var gate=new Mutex(false,@"Local\CodexPet.Expand."+Version)) {
        try { if(!gate.WaitOne(TimeSpan.FromSeconds(120)))throw new TimeoutException("Another copy is still starting."); }
        catch(AbandonedMutexException) {}
        try {
          if(!File.Exists(Path.Combine(dest,Binary)) || !File.Exists(Path.Combine(dest,"resources","app","boot.mjs"))){
            string stage=Path.Combine(root,"stage-"+Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(stage);
            string prefix=Path.GetFullPath(stage)+Path.DirectorySeparatorChar;
            using(var data=Assembly.GetExecutingAssembly().GetManifestResourceStream("runtime.zip"))
            using(var zip=new ZipArchive(data, ZipArchiveMode.Read)){
              foreach(var item in zip.Entries) {
                var target=Path.GetFullPath(Path.Combine(stage,item.FullName));
                if(!target.StartsWith(prefix,StringComparison.OrdinalIgnoreCase))throw new InvalidDataException("Invalid path.");
                if(String.IsNullOrEmpty(item.Name))continue;
                Directory.CreateDirectory(Path.GetDirectoryName(target));
                using(var input=item.Open())
                using(var output=new FileStream(target,FileMode.CreateNew,FileAccess.Write,FileShare.None))
                  input.CopyTo(output);
                if(new FileInfo(target).Length!=item.Length)throw new InvalidDataException("Incomplete file.");
              }
            }
            if(Directory.Exists(dest)) Directory.Move(dest,dest+".incomplete-"+Guid.NewGuid().ToString("N"));
            Directory.Move(stage,dest);
          }
        } finally {gate.ReleaseMutex();}
      }
      var info=new ProcessStartInfo(Path.Combine(dest,Binary)){UseShellExecute=false,WorkingDirectory=dest};
      info.EnvironmentVariables.Remove("ELECTRON_RUN_AS_NODE");
      info.EnvironmentVariables.Remove("NODE_OPTIONS");
      Process.Start(info);
      return 0;
    } catch(Exception e){
      MessageBox.Show("Codex Pet could not start.\r\n"+e.Message,"Codex Pet",MessageBoxButtons.OK,MessageBoxIcon.Error);
      return 1;
    }
  }
}
