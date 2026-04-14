-include .env

deploy-hashkey:
	DEPLOYER_ADDRESS=$(YOUR_ADDRESS) forge script script/Deploy.s.sol:DeployScript \
		--rpc-url $(HASHKEY_RPC) \
		--account myAccount \
		--sender $(YOUR_ADDRESS) \
		--broadcast \
		-vvvv
