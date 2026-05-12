{
  description = "InfoLead VSCode Extensions Monorepo";

  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils, ... }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
        nodejs = pkgs.nodejs_22;
        pnpm = pkgs.pnpm;
        vsce = pkgs.vsce;

        # Common build function for plugins
        buildPlugin = pluginName: pkgs.mkYarnPackage {
          name = pluginName;
          src = ./packages/${pluginName};
          buildPhase = ''
            cd packages/${pluginName}
            pnpm install
            pnpm run compile
            pnpm run package
          '';
          installPhase = ''
            mkdir -p $out
            cp packages/${pluginName}/*.vsix $out/
          '';
          nativeBuildInputs = [ nodejs pnpm ];
        };
      in
      {
        # Development shell
        devShells.default = pkgs.mkShell {
          buildInputs = [
            nodejs
            pnpm
            vsce
            pkgs.git
          ];

          shellHook = ''
            echo "InfoLead VSCode Extensions Dev Environment"
            echo "Node.js: $(node --version)"
            echo "pnpm: $(pnpm --version)"
          '';
        };

        # Build targets
        packages = {
          file-cli-runner = buildPlugin "file-cli-runner";
          all = pkgs.symlinkJoin {
            name = "all-extensions";
            paths = [
              self.packages.${system}.file-cli-runner
            ];
          };
        };

        # Default build target
        defaultPackage = self.packages.${system}.all;

        # Flake checks
        checks = {
          format = pkgs.runCommand "format-check" {
            buildInputs = [ nodejs pnpm ];
          } ''
            cp -r ${self} source
            cd source
            pnpm install
            pnpm run lint
            touch $out
          '';
        };
      }
    );
}
